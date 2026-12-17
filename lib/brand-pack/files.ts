/**
 * The brand pack's files for AI coding tools, written from a theme:
 * DESIGN.md (read by Claude Code, Cursor and others), design tokens in the
 * W3C format, and a shadcn/Tailwind theme to paste into globals.css.
 */
import type { BrandTheme, Mode } from "@/lib/brand-pack/theme"
import { stack } from "@/lib/brand-pack/theme"

const ROLES: [keyof Mode, string, string][] = [
  ["background", "background", "Page background"],
  ["foreground", "foreground", "Body text"],
  ["card", "card", "Cards, panels and popovers"],
  ["muted", "muted", "Quiet surfaces: table stripes, inputs at rest"],
  ["mutedForeground", "muted-foreground", "Secondary text, captions"],
  ["border", "border", "Borders and dividers"],
  ["primary", "primary", "Main buttons, links, focus, the one thing to press"],
  ["primaryForeground", "primary-foreground", "Text on primary"],
  ["secondary", "secondary", "Second buttons, chips, selected rows"],
  ["secondaryForeground", "secondary-foreground", "Text on secondary"],
  ["ring", "ring", "Focus rings"],
]

/** DESIGN.md: the brand in words an AI coding tool follows. */
export function designMd(name: string, theme: BrandTheme): string {
  const row = (mode: Mode) =>
    ROLES.map(
      ([key, token, use]) => `| \`--${token}\` | \`${mode[key]}\` | ${use} |`
    ).join("\n")
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  return `# ${name} design

Build every screen of ${name} with this file. Use only these colours, faces
and shapes. When something is not covered, choose the quieter option.

## Logo

- Files are in \`brand/\`: \`${slug}-logo.svg\` (wide), \`${slug}-compact.svg\`
  (square spaces), \`${slug}-icon.svg\` (app icon, avatar), \`favicon.svg\`.
- Use \`${slug}-logo-reversed.svg\` on dark backgrounds.
- Never recolour, stretch, outline or add effects to the logo.
- Leave clear space around it equal to the height of its first letter.

## Colour

Logo colours: background \`${theme.logo.bg}\`, ink \`${theme.logo.ink}\`,
accent \`${theme.logo.accent}\`.

### Light

| Token | Value | Use |
| --- | --- | --- |
${row(theme.light)}

### Dark

| Token | Value | Use |
| --- | --- | --- |
${row(theme.dark)}

- One primary action per screen. Everything else is secondary or plain text.
- No gradients, glows or purple-to-blue washes. Flat colour only.
- Shadows, when needed, are soft and tinted with \`--primary\`, never black.

## Type

- Headings: **${theme.heading.family}** (\`font-family: ${stack(theme.heading)}\`).
- Body and interface: **${theme.body.family}** (\`font-family: ${stack(theme.body)}\`).
- Both are free on Google Fonts.
- Sizes: 14px interface text, 16px body, headings from 24px up in steps of
  1.25. Line height 1.5 for body, 1.1 for large headings.

## Shape

- Corner radius \`${theme.radius}\` on cards, inputs and buttons.
- Borders are 1px \`--border\`. Prefer a border to a shadow.
- Spacing on a 4px grid; generous space between sections.
`
}

/** Design tokens in the W3C Design Tokens format (2025.10). */
export function tokensJson(theme: BrandTheme): string {
  const colours = (mode: Mode) =>
    Object.fromEntries(
      ROLES.map(([key, token]) => [
        token,
        { $type: "color", $value: mode[key] },
      ])
    )
  return JSON.stringify(
    {
      logo: {
        background: { $type: "color", $value: theme.logo.bg },
        ink: { $type: "color", $value: theme.logo.ink },
        accent: { $type: "color", $value: theme.logo.accent },
      },
      light: colours(theme.light),
      dark: colours(theme.dark),
      font: {
        heading: {
          $type: "fontFamily",
          $value: [theme.heading.family, theme.heading.fallback],
        },
        body: {
          $type: "fontFamily",
          $value: [theme.body.family, theme.body.fallback],
        },
      },
      radius: { $type: "dimension", $value: theme.radius },
    },
    null,
    2
  )
}

/** The shadcn/Tailwind v4 theme for globals.css. */
export function themeCss(theme: BrandTheme): string {
  const block = (mode: Mode) =>
    ROLES.map(([key, token]) => `  --${token}: ${mode[key]};`).join("\n")
  return `:root {
${block(theme.light)}
  --radius: ${theme.radius};
  --font-heading: ${stack(theme.heading)};
  --font-sans: ${stack(theme.body)};
}

.dark {
${block(theme.dark)}
}
`
}
