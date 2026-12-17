/** The file a family's weight is kept in, under lib/brand-pack/fonts. */
export function fontFile(family: string, weight: number): string {
  return `${family.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${weight}.ttf`
}
