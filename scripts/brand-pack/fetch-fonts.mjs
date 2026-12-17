/**
 * Downloads, once, the font files the brand pack's artwork is set in, so
 * drawing a pack never waits on Google. Every family is under the SIL Open
 * Font License, which allows shipping the files.
 *
 *   node --import ./scripts/logo-audit/register.mjs scripts/brand-pack/fetch-fonts.mjs
 *
 * Writes lib/brand-pack/fonts/<family>-<weight>.ttf. Asked without a browser's
 * user agent, Google answers with TrueType, which the renderer reads.
 */
import { mkdir, writeFile, access } from "node:fs/promises"
import { ALL_FACES, artWeights } from "../../lib/brand-pack/theme.ts"
import { fontFile } from "../../lib/brand-pack/font-files.ts"

const OUT = new URL("../../lib/brand-pack/fonts/", import.meta.url)
await mkdir(OUT, { recursive: true })

const wanted = new Map()
for (const pair of ALL_FACES) {
  const w = artWeights(pair)
  wanted.set(fontFile(pair.heading.family, w.heading), [
    pair.heading.family,
    w.heading,
  ])
  wanted.set(fontFile(pair.body.family, w.body), [pair.body.family, w.body])
  wanted.set(fontFile(pair.body.family, w.bodyStrong), [
    pair.body.family,
    w.bodyStrong,
  ])
}

for (const [file, [family, weight]] of wanted) {
  const target = new URL(file, OUT)
  try {
    await access(target)
    continue
  } catch {}
  const css = await (
    await fetch(
      `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}`
    )
  ).text()
  const url = css.match(/url\((https:[^)]+\.ttf)\)/)?.[1]
  if (!url) throw new Error(`No TrueType file for ${family} ${weight}:\n${css}`)
  const data = new Uint8Array(await (await fetch(url)).arrayBuffer())
  await writeFile(target, data)
  console.log(file, data.length)
}
console.log(`${wanted.size} files`)
