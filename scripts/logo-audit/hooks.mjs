// Lets Node run the logo engine as it is: "@/" paths and plain JSON imports.
import { pathToFileURL } from "node:url"
import { existsSync } from "node:fs"
import path from "node:path"

const root = path.resolve(import.meta.dirname, "../..")

export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    const base = path.join(root, specifier.slice(2))
    for (const ext of ["", ".ts", ".tsx", ".json"]) {
      if (existsSync(base + ext) && !base.endsWith("/")) {
        const file = base + ext
        if (path.extname(file)) return next(pathToFileURL(file).href, context)
      }
    }
  }
  return next(specifier, context)
}

export async function load(url, context, next) {
  if (url.endsWith(".json")) {
    return next(url, { ...context, importAttributes: { type: "json" } })
  }
  return next(url, context)
}
