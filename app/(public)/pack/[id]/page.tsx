import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import PackDownload from "@/components/check/pack-download"
import Wordmark from "@/components/report/wordmark"
import { Button } from "@/components/ui/button"
import { ApiError } from "@/lib/api"
import { getPack, type Pack } from "@/lib/pack"
import { nameToSlug } from "@/lib/utils"

/**
 * A bought brand pack, at the private address Stripe returns to and the
 * email links to. The files are drawn when they are downloaded.
 */

export const dynamic = "force-dynamic"

async function load(id: string): Promise<Pack> {
  if (!/^[A-Za-z0-9_-]{20,40}$/.test(id)) notFound()
  try {
    return await getPack(id)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const pack = await load(id)
  return {
    title: `${pack.name} brand pack`,
    robots: { index: false, follow: false },
  }
}

const CONTENTS: [string, string][] = [
  ["Logo", "Every version as SVG and PNG, with a transparent one."],
  ["Icons", "App icons, the home-screen icon and the favicon in every size."],
  ["Social", "X, Instagram and LinkedIn pictures, and the link preview."],
  ["Brand guide", "Six pages on the logo, colour and type, as a PDF."],
  ["For AI tools", "DESIGN.md, tokens.json and a shadcn theme."],
  ["Record", "The record of the check, as a PDF and as data."],
]

export default async function PackPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const pack = await load(id)
  const back = `/check/${nameToSlug(pack.name)}${pack.design_ref ? `?d=${pack.design_ref}` : ""}`

  return (
    <main className="mx-auto grid max-w-7xl gap-12 px-4 py-16 md:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:items-center">
      <div className="space-y-8">
        {pack.status === "paid" ? (
          <>
            <div className="space-y-4">
              <h1 className="font-heading text-5xl leading-[1.02] tracking-tight text-balance md:text-6xl">
                The {pack.name} brand pack is yours.
              </h1>
              <p className="text-lg text-pretty text-muted-foreground">
                {pack.email
                  ? `The link to this page went to ${pack.email}. Keep it: it is how you download the files again.`
                  : "Keep the address of this page: it is how you download the files again."}{" "}
                Change the logo any time on {pack.name}&rsquo;s page and put the
                new one in, free; every download draws the logo shown here.
              </p>
            </div>
            <PackDownload id={pack.id} name={pack.name} />
            <dl className="grid gap-x-8 gap-y-5 border-t pt-8 sm:grid-cols-2">
              {CONTENTS.map(([title, what]) => (
                <div key={title}>
                  <dt className="font-semibold">{title}</dt>
                  <dd className="text-sm text-muted-foreground">{what}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : pack.status === "refunded" ? (
          <div className="space-y-4">
            <h1 className="font-heading text-5xl leading-[1.02] tracking-tight md:text-6xl">
              This pack was refunded.
            </h1>
            <p className="text-lg text-muted-foreground">
              The money went back, so its files are no longer available.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h1 className="font-heading text-5xl leading-[1.02] tracking-tight md:text-6xl">
              Confirming your payment.
            </h1>
            <p className="text-lg text-pretty text-muted-foreground">
              This takes a few seconds. This page updates by itself, and the
              link goes to your email as well.
            </p>
            <PackDownload id={pack.id} name={pack.name} waiting />
          </div>
        )}
        <Button asChild variant="outline" className="max-sm:w-full">
          <Link href={back}>Change the logo</Link>
        </Button>
      </div>

      <Wordmark
        name={pack.name}
        design={pack.design}
        aspect={1.2}
        fixed
        className="border shadow-xl shadow-primary/10"
      />
    </main>
  )
}
