// Sending a file to the court's storage. The bytes go from this browser
// straight to object storage with signed links: nothing passes through the
// app server or Vercel. A small file is one PUT; a large one is cut into
// parts that go three at a time, each retried on its own, so a bad moment
// on the network costs one part and never the whole file.
import { ApiError, apiRequest } from "./api"

type Start = {
  id: number
  mode: "single" | "multipart"
  url: string | null
  part_size: number | null
  parts: { number: number; url: string }[]
}

export type Upload = {
  /** Resolves with the file's id once the court has it. */
  done: Promise<number>
  cancel: () => void
}

const PARALLEL = 3
const TRIES = 4

class Canceled extends Error {}

/** One PUT, with byte progress. Resolves with the ETag the store returned. */
function put(
  url: string,
  body: Blob,
  onBytes: (loaded: number) => void,
  signal: AbortSignal
): Promise<string> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", url)
    xhr.upload.onprogress = (event) => onBytes(event.loaded)
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onBytes(body.size)
        resolve(xhr.getResponseHeader("ETag") ?? "")
      } else {
        reject(new Error(`storage answered ${xhr.status}`))
      }
    }
    xhr.onerror = () => reject(new Error("network"))
    xhr.ontimeout = () => reject(new Error("timeout"))
    xhr.onabort = () => reject(new Canceled())
    signal.addEventListener("abort", () => xhr.abort(), { once: true })
    xhr.send(body)
  })
}

async function withRetries<T>(run: () => Promise<T>, signal: AbortSignal) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await run()
    } catch (error) {
      if (error instanceof Canceled || signal.aborted) throw new Canceled()
      if (attempt >= TRIES) throw error
      await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt))
    }
  }
}

export function uploadEvidence(
  caseId: string,
  file: File,
  options: {
    orderId?: number | null
    onStart?: (fileId: number) => void
    onProgress?: (fraction: number) => void
  } = {}
): Upload {
  const controller = new AbortController()
  const { signal } = controller
  let fileId: number | null = null
  const base = `/api/v1/courts/${encodeURIComponent(caseId)}/files`

  async function run(): Promise<number> {
    const start = await apiRequest<Start>(base, {
      method: "POST",
      body: {
        name: file.name,
        mime: file.type,
        size: file.size,
        order_id: options.orderId ?? null,
      },
      signal,
    })
    fileId = start.id
    options.onStart?.(start.id)
    const sent = new Map<number, number>()
    const report = () => {
      let total = 0
      for (const bytes of sent.values()) total += bytes
      options.onProgress?.(Math.min(total / file.size, 1))
    }

    let parts: { number: number; etag: string }[] = []
    if (start.mode === "single" && start.url) {
      const url = start.url
      await withRetries(
        () =>
          put(
            url,
            file,
            (loaded) => {
              sent.set(0, loaded)
              report()
            },
            signal
          ),
        signal
      )
    } else {
      const size = start.part_size ?? 8 * 1024 * 1024
      const queue = [...start.parts]
      const finished: { number: number; etag: string }[] = []
      const worker = async () => {
        for (let one = queue.shift(); one; one = queue.shift()) {
          const { number, url } = one
          const slice = file.slice((number - 1) * size, number * size)
          const etag = await withRetries(
            () =>
              put(
                url,
                slice,
                (loaded) => {
                  sent.set(number, loaded)
                  report()
                },
                signal
              ),
            signal
          )
          if (!etag) {
            throw new Error(
              "The store did not return a part receipt. Its CORS rule must expose the ETag header."
            )
          }
          finished.push({ number, etag })
        }
      }
      await Promise.all(Array.from({ length: PARALLEL }, worker))
      parts = finished
    }

    await apiRequest(`${base}/${start.id}/done`, {
      method: "POST",
      body: { parts },
      signal,
      timeoutMs: 60000,
    })
    return start.id
  }

  const done = run().catch(async (error) => {
    // A file that did not make it leaves nothing behind.
    if (fileId !== null) {
      void apiRequest(`${base}/${fileId}`, { method: "DELETE" }).catch(
        () => undefined
      )
    }
    if (error instanceof Canceled) throw new ApiError(0, "Upload canceled.")
    if (error instanceof ApiError) throw error
    throw new ApiError(
      0,
      error instanceof Error && error.message.includes("ETag")
        ? error.message
        : "The upload was interrupted. Try again."
    )
  })

  return { done, cancel: () => controller.abort() }
}
