import { ArrowRight01Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Banner, Post, Story } from "@/components/check/brand-art"
import ClosingCta from "@/components/landing/closing-cta"
import FocusPrompterButton from "@/components/landing/focus-prompter-button"
import Wordmark from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { FaqItem, FaqList } from "@/components/ui/faq-list"
import { designMd } from "@/lib/brand-pack/files"
import { brandTheme } from "@/lib/brand-pack/theme"
import { SAMPLE } from "@/lib/landing-sample"
import { PACK_PRICE, PACK_PRICE_PRO, pageMetadata } from "@/lib/site"
import { logo, type Design } from "@/lib/wordmark"

export const metadata: Metadata = pageMetadata({
  title: `Brand pack: every file to launch a name, $${PACK_PRICE} once`,
  description: `Logo files, app icons and favicon, a social set at each platform's real size, a six-page brand guide, files your AI coding tools follow, and the dated record of the name's check. Drawn from the name's own logo. $${PACK_PRICE} once a name, $${PACK_PRICE_PRO} with Pro.`,
  path: "/brand-pack",
})

const top = SAMPLE.names[0]
const design = top.design as Design
const full = logo(top.name, 0, design)
const domain = `${top.name.toLowerCase()}.com`
const slug = top.name.toLowerCase()
// The opening of the DESIGN.md this pack would hold, word for word.
const designExcerpt = designMd(top.name, brandTheme(full.palette, full.font))
  .split("\n")
  .slice(0, 26)
  .join("\n")

const GUIDE = [
  ["Cover", "The name, its logo and the address."],
  ["The logo", "Clear space, and the smallest it may go."],
  [
    "One logo, four shapes",
    "Wide, reversed, compact and icon, and where each goes.",
  ],
  ["Colour", "Every colour with its code, and what it is for."],
  ["Type", "The two typefaces, their weights and sizes."],
  ["Keep it as it is drawn", "What never to do to the logo."],
] as const

const FAQS = [
  {
    question: "How do I buy it?",
    answer:
      "Check the name, or describe your idea and pick one of the names. On the name's page, choose the logo you want and press Get the brand pack. Checkout is by Stripe.",
  },
  {
    question: "Can I change the logo after I buy?",
    answer:
      "Yes, as often as you like, at no charge. Design another logo on the name's page and put it into your pack; every file is drawn again from it the next time you download.",
  },
  {
    question: "How do I get the files again?",
    answer:
      "The link to your pack comes by email. It opens the pack's page, where the whole pack downloads as one zip, drawn fresh each time.",
  },
  {
    question: "What does Pro change?",
    answer: `The pack is $${PACK_PRICE_PRO} instead of $${PACK_PRICE}, for every name.`,
  },
  {
    question: "Is anything free?",
    answer:
      "The logo files are: the logo as SVG and PNG, its icon and a favicon download free from any checked name's page. The pack adds everything else here.",
  },
  {
    question: "Does it register the name for me?",
    answer:
      "No. The pack is the brand's files. The name's page lists where to claim the website address and each username, and a trademark is a separate filing.",
  },
] as const

function Piece({
  id,
  title,
  text,
  files,
  children,
}: {
  id: string
  title: string
  text: string
  files: string[]
  children: React.ReactNode
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t px-4 py-16 md:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
        <div className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <h2 className="font-heading text-4xl leading-tight text-balance md:text-5xl">
            {title}
          </h2>
          <p className="text-lg text-pretty text-muted-foreground">{text}</p>
          <ul className="divide-y border-y font-mono text-sm">
            {files.map((file) => (
              <li key={file} className="truncate py-2" title={file}>
                {file}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </section>
  )
}

export default function BrandPackPage() {
  return (
    <>
      <section className="px-4 pt-10 pb-16 md:pt-16 md:pb-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,36rem)] lg:gap-16">
          <div className="space-y-8">
            <div className="space-y-5">
              <p className="text-sm">The brand pack</p>
              <h1 className="font-heading text-6xl leading-[0.95] tracking-tight text-balance sm:text-7xl lg:text-8xl">
                Every file to launch the name.
              </h1>
              <p className="max-w-xl text-xl text-pretty text-muted-foreground">
                Drawn from the name&rsquo;s own logo, at each platform&rsquo;s
                real size. ${PACK_PRICE} once a name, ${PACK_PRICE_PRO} with
                Pro. Change the logo whenever you like and download it all
                again, free.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <FocusPrompterButton mode="name" className="max-sm:w-full">
                Check a name to start
                <HugeiconsIcon icon={ArrowRight01Icon} data-icon="inline-end" />
              </FocusPrompterButton>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="max-sm:w-full"
              >
                <a href="#logo">See what is inside</a>
              </Button>
            </div>
          </div>
          <div className="space-y-5">
            <Banner
              full={full}
              width={1500}
              height={500}
              domain={domain}
              className="border shadow-2xl shadow-primary/20"
            />
            <p className="text-sm text-muted-foreground">
              Everything on this page is the pack for {top.name}, a name from
              one idea&rsquo;s run, exactly as the pack draws it.
            </p>
          </div>
        </div>
      </section>

      <Piece
        id="logo"
        title="The logo, in every shape."
        text="Wide for a header, reversed for a dark ground, compact for a square, and the icon on its own. Each as a vector to scale to any size, and as a picture ready to drop in."
        files={[
          `logo/svg/${slug}-logo.svg`,
          `logo/svg/${slug}-logo-reversed.svg`,
          `logo/svg/${slug}-compact.svg`,
          `logo/svg/${slug}-icon.svg`,
          `logo/svg/${slug}-logo-transparent.svg`,
        ]}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="border sm:col-span-2">
            <Wordmark name={top.name} design={design} aspect={3} fixed />
          </div>
          <div className="border">
            <Wordmark
              name={top.name}
              design={design}
              kind="reversed"
              aspect={1.6}
              fixed
            />
          </div>
          <div className="border">
            <Wordmark
              name={top.name}
              design={design}
              kind="compact"
              aspect={1.6}
              fixed
            />
          </div>
        </div>
      </Piece>

      <Piece
        id="icons"
        title="Icons for the site and the app."
        text="The icon at every size an app store, a phone's home screen and a browser tab ask for, with a favicon drawn simpler so it still reads at sixteen pixels."
        files={[
          "icons/icon-1024.png",
          "icons/icon-512.png",
          "icons/icon-192.png",
          "icons/apple-touch-icon.png",
          "icons/favicon.ico",
          "icons/favicon.svg",
        ]}
      >
        <div className="flex flex-wrap items-end gap-8 border p-8 sm:p-10">
          {[
            [192, "icon"],
            [120, "icon"],
            [64, "icon"],
            [32, "favicon"],
            [16, "favicon"],
          ].map(([size, kind]) => (
            <figure key={size} className="space-y-3">
              <div style={{ width: size as number }}>
                <Wordmark
                  name={top.name}
                  design={design}
                  kind={kind as "icon" | "favicon"}
                  aspect={1}
                  fixed
                />
              </div>
              <figcaption className="text-sm text-muted-foreground">
                {size}px
              </figcaption>
            </figure>
          ))}
        </div>
      </Piece>

      <Piece
        id="social"
        title="A social set, ready to post."
        text="Profile pictures, a banner for each site, posts and a story, each at the size the platform asks for. The launch post already says the address is live."
        files={[
          "social/x-header.png",
          "social/x-profile-picture.png",
          "social/instagram-post-1-logo.png",
          "social/instagram-post-2-launch.png",
          "social/instagram-post-3-symbol.png",
          "social/instagram-story.png",
          "social/instagram-profile-picture.png",
          "social/linkedin-banner.png",
          "social/linkedin-company-logo.png",
          "social/link-preview.png",
        ]}
      >
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.47fr)]">
          <div className="grid content-start gap-5">
            <Banner
              full={full}
              width={1500}
              height={500}
              ground="dark"
              domain={domain}
              className="border"
            />
            <div className="grid grid-cols-2 gap-5">
              <Post
                full={full}
                kind="symbol"
                domain={domain}
                className="border"
              />
              <Post
                full={full}
                kind="launch"
                domain={domain}
                className="border"
              />
            </div>
          </div>
          <Story
            full={full}
            name={top.name}
            domain={domain}
            className="border max-lg:mx-auto max-lg:max-w-72"
          />
        </div>
      </Piece>

      <Piece
        id="guide"
        title="A brand guide to hand over."
        text="Six pages, as a PDF, for whoever builds the site, prints the sign or designs the menu. It says how the logo is used, the colours by code, and the type."
        files={[`guide/${slug}-brand-guide.pdf`]}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {GUIDE.map(([title, what], index) => (
            <figure key={title} className="border bg-card">
              <Image
                src={`/brand-pack/guide/${index + 1}`}
                alt={`Page ${index + 1} of the ${top.name} brand guide: ${title}`}
                width={3508}
                height={2480}
                sizes="(min-width: 1024px) 420px, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full"
              />
              <figcaption className="space-y-0.5 border-t px-4 py-3">
                <p className="font-medium">{title}</p>
                <p className="text-sm text-muted-foreground">{what}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Piece>

      <Piece
        id="ai"
        title="Files your AI tools follow."
        text="Building the product with Claude Code, Cursor, v0 or Lovable? Put these in the project and what they build comes out in your colours and type, without you describing the brand every time."
        files={["ai/DESIGN.md", "ai/tokens.json", "ai/globals.css"]}
      >
        <figure className="border">
          <figcaption className="border-b px-4 py-2.5 font-mono text-sm">
            ai/DESIGN.md
          </figcaption>
          <pre className="max-h-[32rem] overflow-auto bg-muted/40 p-5 font-mono text-sm leading-relaxed whitespace-pre-wrap">
            {designExcerpt}
          </pre>
        </figure>
      </Piece>

      <Piece
        id="record"
        title="The record of the check."
        text="What was free and what was taken on the day the name was checked, as a dated PDF and as data. Kept with the brand, so the day you claimed it is on file."
        files={[`record/${slug}-check-record.pdf`, "record/record.json"]}
      >
        <dl className="grid gap-px border bg-border sm:grid-cols-2">
          {[
            [
              "Website addresses",
              `${SAMPLE.check.domainsFree} of ${SAMPLE.check.domainsOf} free`,
            ],
            [
              "Usernames",
              `${SAMPLE.check.socialsFree} of ${SAMPLE.check.socialsOf} free`,
            ],
            [
              "App stores",
              SAMPLE.check.apps
                ? `${SAMPLE.check.apps} doing the same job`
                : "No look-alikes",
            ],
            ["The day", "Dated, with each answer as it came"],
          ].map(([label, value]) => (
            <div key={label} className="space-y-1 bg-background p-6">
              <dt className="text-sm">{label}</dt>
              <dd className="text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </Piece>

      <section className="border-t bg-muted/40 px-4 py-16 md:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16">
          <div className="space-y-5">
            <h2 className="font-heading text-4xl leading-tight md:text-5xl">
              Questions.
            </h2>
            <Button
              asChild
              variant="outline"
              size="lg"
              className="max-sm:w-full"
            >
              <Link href="/pricing">Every price</Link>
            </Button>
          </div>
          <FaqList className="border-t">
            {FAQS.map((faq, index) => (
              <FaqItem
                key={faq.question}
                question={faq.question}
                open={index === 0}
              >
                {faq.answer}
              </FaqItem>
            ))}
          </FaqList>
        </div>
      </section>

      <ClosingCta
        title="Start with the name."
        lede="Check it, or describe the idea. The pack is one press away on the name's page."
      />
    </>
  )
}
