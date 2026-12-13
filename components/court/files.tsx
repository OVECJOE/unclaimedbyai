"use client"

// Bringing files to court: drop them or choose them, watch them go, then
// watch the clerk read them. Files travel from the browser straight to
// storage in parts (lib/upload.ts); what shows here after that is the
// court's own account of each file: reading, read, or unreadable.
import { useEffect, useRef, useState } from "react"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AttachmentIcon,
  Cancel01Icon,
  File01Icon,
  Image01Icon,
  Mic01Icon,
} from "@hugeicons/core-free-icons"
import { toast } from "sonner"
import Spoken from "./spoken"
import { Button } from "@/components/ui/button"
import { toastApiError } from "@/lib/api-errors"
import {
  fileLink,
  getCourt,
  removeFile,
  type CourtCase,
  type CourtFile,
} from "@/lib/court"
import { uploadEvidence, type Upload } from "@/lib/upload"
import { cn } from "@/lib/utils"

const DOCUMENTS = ["pdf", "docx", "txt", "md", "csv"]
const IMAGES = ["png", "jpg", "jpeg", "webp"]
const RECORDINGS = [
  "mp3",
  "wav",
  "m4a",
  "mp4",
  "ogg",
  "oga",
  "webm",
  "flac",
  "aac",
]
const ACCEPT = [...DOCUMENTS, ...IMAGES, ...RECORDINGS]
  .map((one) => `.${one}`)
  .join(",")
const MAX_DOCUMENT = 20 * 1024 * 1024
const MAX_AUDIO = 25 * 1024 * 1024
const MAX_IMAGE = 10 * 1024 * 1024
const MAX_FILES = 8

type Local = {
  key: string
  name: string
  size: number
  kind: Kind
  progress: number
  error: string | null
  upload: Upload | null
  fileId: number | null
}

function extension(name: string) {
  const dot = name.lastIndexOf(".")
  return dot < 0 ? "" : name.slice(dot + 1).toLowerCase()
}

type Kind = "document" | "audio" | "image"

function kindOf(file: File): Kind | null {
  const ext = extension(file.name)
  if (IMAGES.includes(ext)) return "image"
  if (DOCUMENTS.includes(ext)) return "document"
  if (RECORDINGS.includes(ext) || file.type.startsWith("audio/")) return "audio"
  return null
}

function sizeWords(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function Bar({ value }: { value: number | null }) {
  return (
    <span aria-hidden className="block h-1 w-full overflow-hidden bg-border">
      {value === null ? (
        <span className="block h-full w-1/3 animate-pulse bg-primary" />
      ) : (
        <span
          className="block h-full bg-primary transition-[width] duration-150"
          style={{ width: `${Math.round(value * 100)}%` }}
        />
      )}
    </span>
  )
}

function KindIcon({ kind }: { kind: Kind }) {
  return (
    <HugeiconsIcon
      icon={
        kind === "audio"
          ? Mic01Icon
          : kind === "image"
            ? Image01Icon
            : File01Icon
      }
      className="mt-0.5 size-5 shrink-0 text-muted-foreground"
    />
  )
}

/** A recording plays inline once the person asks; a document opens in a tab. */
function Open({ caseId, file }: { caseId: string; file: CourtFile }) {
  const [url, setUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const { url: link } = await fileLink(caseId, file.id)
      if (file.kind === "audio") setUrl(link)
      else window.open(link, "_blank", "noopener,noreferrer")
    } catch (error) {
      toastApiError(error, "Could not open that file.")
    } finally {
      setLoading(false)
    }
  }

  if (url) {
    return (
      <audio
        controls
        autoPlay
        src={url}
        className="mt-2 h-9 w-full"
        aria-label={`Recording ${file.name}`}
      />
    )
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      disabled={loading}
      onClick={() => void load()}
    >
      {file.kind === "audio" ? "Play" : "Open"}
    </Button>
  )
}

export function EvidenceTray({
  courtCase,
  orderId = null,
  onCase,
  disabled = false,
}: {
  courtCase: CourtCase
  /** The evidence order these files answer, if any. */
  orderId?: number | null
  onCase: (next: CourtCase) => void
  disabled?: boolean
}) {
  const [local, setLocal] = useState<Local[]>([])
  const [over, setOver] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const caseId = courtCase.id
  const files = courtCase.files ?? []
  const held =
    files.filter((one) => one.state !== "failed").length + local.length

  function patch(key: string, change: Partial<Local>) {
    setLocal((rows) =>
      rows.map((row) => (row.key === key ? { ...row, ...change } : row))
    )
  }

  // A screenshot pasted anywhere on the page, such as into the answer box,
  // is brought to court; pasted words are left alone.
  const bringer = useRef<(files: File[]) => void>(() => {})
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const pasted = Array.from(event.clipboardData?.files ?? [])
      if (disabled || pasted.length === 0) return
      event.preventDefault()
      bringer.current(pasted)
    }
    document.addEventListener("paste", onPaste)
    return () => document.removeEventListener("paste", onPaste)
  }, [disabled])

  function bring(chosen: FileList | File[]) {
    let room = MAX_FILES - held
    for (const file of Array.from(chosen)) {
      const kind = kindOf(file)
      if (kind === null) {
        toast.error(
          `${file.name}: the court takes PDF, Word, text and CSV files, screenshots and recordings. Video is not accepted yet.`
        )
        continue
      }
      const most =
        kind === "audio"
          ? MAX_AUDIO
          : kind === "image"
            ? MAX_IMAGE
            : MAX_DOCUMENT
      if (file.size > most) {
        toast.error(
          `${file.name} is over ${most / (1024 * 1024)} MB. Cut it down and try again.`
        )
        continue
      }
      if (room <= 0) {
        toast.error(`A case holds up to ${MAX_FILES} files.`)
        break
      }
      room -= 1
      const key = `${file.name}-${file.size}-${crypto.randomUUID()}`
      const upload = uploadEvidence(caseId, file, {
        orderId,
        onStart: (fileId) => patch(key, { fileId }),
        onProgress: (progress) => patch(key, { progress }),
      })
      setLocal((rows) => [
        ...rows,
        {
          key,
          name: file.name,
          size: file.size,
          kind,
          progress: 0,
          error: null,
          upload,
          fileId: null,
        },
      ])
      upload.done
        .then(async () => {
          onCase(await getCourt(caseId))
          setLocal((rows) => rows.filter((row) => row.key !== key))
        })
        .catch((error: Error) =>
          patch(key, { error: error.message, upload: null })
        )
    }
  }

  async function discard(file: CourtFile) {
    try {
      await removeFile(caseId, file.id)
      onCase(await getCourt(caseId))
    } catch (error) {
      toastApiError(error, "Could not remove that file.")
    }
  }

  useEffect(() => {
    bringer.current = bring
  })

  const rows = files.length + local.length

  return (
    <div className="space-y-3">
      <div
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setOver(true)
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault()
          setOver(false)
          if (!disabled) bring(event.dataTransfer.files)
        }}
        className={cn(
          "flex items-center gap-3 border border-dashed p-2 transition-colors sm:p-3",
          over ? "border-primary bg-primary/5" : "border-border"
        )}
      >
        <input
          ref={input}
          type="file"
          multiple
          accept={ACCEPT}
          className="sr-only"
          tabIndex={-1}
          onChange={(event) => {
            if (event.target.files) bring(event.target.files)
            event.target.value = ""
          }}
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled || held >= MAX_FILES}
          onClick={() => input.current?.click()}
        >
          <HugeiconsIcon icon={AttachmentIcon} className="size-4" />
          Bring a file
        </Button>
        <p className="min-w-0 flex-1 text-xs text-muted-foreground">
          <span className="sm:hidden">
            PDF, Word, text, CSV, screenshots or audio.
          </span>
          <span className="max-sm:hidden">
            Drop a document, a screenshot or a recording here, or paste a
            screenshot. PDF, Word, text, CSV, png, jpg, mp3 or wav. The court
            reads it and quotes it back.
          </span>
        </p>
      </div>

      {rows > 0 ? (
        <ul className="divide-y border">
          {files.map((file) => (
            <li key={file.id} className="flex gap-3 p-3">
              <KindIcon kind={file.kind} />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-sm font-semibold">{file.name}</p>
                {file.state === "processing" ? (
                  <div className="space-y-1" role="status">
                    <Bar value={null} />
                    <p className="text-xs text-muted-foreground">
                      {file.kind === "audio"
                        ? "The clerk is listening to it."
                        : file.kind === "image"
                          ? "The clerk is looking at it."
                          : "The clerk is reading it."}
                    </p>
                  </div>
                ) : null}
                {file.state === "ready" ? (
                  <Spoken
                    text={file.summary ?? ""}
                    className="text-sm text-muted-foreground"
                  />
                ) : null}
                {file.state === "ready" && file.note ? (
                  <p className="text-xs text-muted-foreground">{file.note}</p>
                ) : null}
                {file.state === "failed" ? (
                  <p className="text-sm text-destructive" role="alert">
                    {file.note ?? "The court could not read this file."}
                  </p>
                ) : null}
                {file.state === "ready" && file.kind === "audio" ? (
                  <Open caseId={caseId} file={file} />
                ) : null}
              </div>
              <div className="flex shrink-0 items-start gap-1">
                {file.state === "ready" && file.kind !== "audio" ? (
                  <Open caseId={caseId} file={file} />
                ) : null}
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Remove ${file.name}`}
                  disabled={disabled}
                  onClick={() => void discard(file)}
                >
                  <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
                </Button>
              </div>
            </li>
          ))}
          {local.map((row) => (
            <li key={row.key} className="flex gap-3 p-3">
              <KindIcon kind={row.kind} />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-sm font-semibold">
                  {row.name}{" "}
                  <span className="font-normal text-muted-foreground">
                    {sizeWords(row.size)}
                  </span>
                </p>
                {row.error ? (
                  <p className="text-sm text-destructive" role="alert">
                    {row.error}
                  </p>
                ) : (
                  <div className="space-y-1" role="status">
                    <Bar value={row.progress} />
                    <p className="text-xs text-muted-foreground">
                      Sending {Math.round(row.progress * 100)}%
                    </p>
                  </div>
                )}
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={
                  row.error ? `Dismiss ${row.name}` : `Cancel ${row.name}`
                }
                onClick={() => {
                  row.upload?.cancel()
                  setLocal((rows) => rows.filter((one) => one.key !== row.key))
                }}
              >
                <HugeiconsIcon icon={Cancel01Icon} className="size-4" />
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  )
}
