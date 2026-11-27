import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { SocialIcon } from "@/components/dashboard/social-icons"
import AppStoreMatches from "@/components/dashboard/app-store-matches"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import {
  AiBrain02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  AtSignIcon,
  GlobeIcon,
} from "@hugeicons/core-free-icons"
import { notFound, redirect } from "next/navigation"
import { Suspense } from "react"
import { ScoreGauge } from "@/components/app/score-gauge"
import { TierBadge, type Tier } from "@/components/tier-badge"
import { WatchButton } from "@/components/dashboard/watch-button"
import BuyReportButton from "@/components/dashboard/buy-report-button"
import CopySummaryButton from "@/components/dashboard/copy-summary-button"
import { Button } from "@/components/ui/button"
import PaymentFlag from "@/components/dashboard/payment-flag"
import { formatDateTime } from "@/lib/utils"
import DomainChip from "@/components/domain-chip"
import { apiServer } from "@/lib/api-server"
import {
  ApiError,
  getReport,
  type CheckReport,
  type SearchDetail,
  type WatchList,
} from "@/lib/api"
import { aiVerdict, isSelfCheck } from "@/lib/result-mappers"

export const dynamic = "force-dynamic"

const VERDICTS = ["Clean", "Minor", "Hard"] as const
type Verdict = (typeof VERDICTS)[number]

const VERDICT_COLORS: Record<Verdict, string> = {
  Clean: "bg-green-600 text-white px-1.5 py-0.5",
  Minor: "bg-yellow-500 text-black px-1.5 py-0.5",
  Hard: "bg-red-600 text-white px-1.5 py-0.5",
}

const RISK_COPY: Record<Verdict, string> = {
  Clean: "Low risk. Safe to build on.",
  Minor: "A few minor collisions. Proceed with care.",
  Hard: "High collision risk. You may want to reconsider.",
}

function toVerdict(value: string): Verdict {
  const mapped = value.charAt(0).toUpperCase() + value.slice(1)
  return (VERDICTS as readonly string[]).includes(mapped)
    ? (mapped as Verdict)
    : "Minor"
}

function toTier(level: CheckReport["overall_risk_level"]): Tier {
  return (level.charAt(0).toUpperCase() + level.slice(1)) as Tier
}

type CheckStatus = { status: string; chipClass: string }

// Tinted chips where the color always matches whether the news is good
// or bad for the user, never where the number sits on a scale.
const CHIP_GREEN =
  "bg-green-600/10 text-green-700 dark:bg-green-400/10 dark:text-green-400 px-1.5 py-0.5 text-xs font-medium"
const CHIP_AMBER =
  "bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-400 px-1.5 py-0.5 text-xs font-medium"
const CHIP_RED =
  "bg-destructive/10 text-destructive px-1.5 py-0.5 text-xs font-medium"

function checkStatus(available: number, total: number): CheckStatus {
  if (available === total) {
    return {
      status: "Fully open",
      chipClass: CHIP_GREEN,
    }
  }
  if (available >= total / 2) {
    return {
      status: "Strong availability",
      chipClass: CHIP_GREEN,
    }
  }
  return {
    status: "Limited availability",
    chipClass: CHIP_AMBER,
  }
}

function CheckTile({
  icon,
  label,
  available,
  total,
  caption,
  chip,
  chipClass,
}: {
  icon: typeof GlobeIcon
  label: string
  available: number
  total: number
  caption: string
  chip: string
  chipClass: string
}) {
  return (
    <div className="space-y-5 bg-card p-5">
      <span className="flex items-center gap-2 text-sm font-medium">
        <span className="flex size-7 items-center justify-center border border-border">
          <HugeiconsIcon icon={icon} className="size-4 text-muted-foreground" />
        </span>
        {label}
      </span>
      <span className="flex items-end justify-between gap-2">
        <span>
          <span className="font-heading text-3xl leading-none font-semibold">
            {available}
            <span className="text-base font-normal text-muted-foreground">
              /{total}
            </span>
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">
            {caption}
          </span>
        </span>
        <Badge className={chipClass}>{chip}</Badge>
      </span>
    </div>
  )
}

export default async function SearchResultNamePage({
  params,
  searchParams,
}: {
  params: Promise<{ searchId: string; name: string }>
  searchParams: Promise<{ [key: string]: string }>
}) {
  const { searchId, name } = await params
  const id = Number.parseInt(searchId, 10)
  if (!Number.isInteger(id)) notFound()
  const incoming = await searchParams
  const backParams = new URLSearchParams()
  for (const key of ["available", "sort", "q"]) {
    if (incoming[key]) backParams.set(key, incoming[key])
  }
  const backSuffix = backParams.toString()
  const backHref = `/dashboard/history/${id}${backSuffix ? `?${backSuffix}` : ""}`

  let search: SearchDetail
  let watches: WatchList | null
  try {
    ;[search, watches] = await Promise.all([
      apiServer<SearchDetail>(`/api/v1/searches/${id}`),
      apiServer<WatchList>("/api/v1/watches").catch(() => null),
    ])
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    if (error instanceof ApiError && error.status === 401) {
      // Signed out: the auth page is the door, and the carried path
      // brings the visitor back to this exact name after signing in.
      redirect(
        `/auth?next=${encodeURIComponent(`/dashboard/history/${id}/results/${name}`)}`
      )
    }
    throw error
  }

  const decodedName = decodeURIComponent(name)
  const nameItem = search.names.find(
    (item) => item.name.toLowerCase() === decodedName.toLowerCase()
  )
  if (!nameItem?.latest_check) {
    notFound()
  }

  const existingWatch = watches?.items.find(
    (item) => item.name.toLowerCase() === nameItem.name.toLowerCase()
  )

  let report: CheckReport
  try {
    report = await getReport(nameItem.latest_check.public_id)
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound()
    throw error
  }

  const freeDomains = report.domains.filter((d) => d.status === "available")
  const availableDomains = freeDomains.length
  // The first free extension is the one worth a register chip: a score
  // this high plus a verified-open domain is the warmest moment in the
  // product, and it evaporates the moment someone else notices it.
  const firstFree = freeDomains[0] ?? null
  const countedSocials = report.socials.filter((s) => !isSelfCheck(s))
  const availableSocials = countedSocials.filter(
    (s) => s.status === "available"
  ).length
  const totalDomains = report.domains.length
  const totalSocials = countedSocials.length
  const verdict = toVerdict(aiVerdict(report))

  const domainStatus = checkStatus(availableDomains, totalDomains)
  const socialStatus = checkStatus(availableSocials, totalSocials)

  const associating = report.ai.filter(
    (row) => !row.error && (row.collision_confidence ?? 0) > 0
  ).length
  // More associations is worse news, so the chip names the risk rather
  // than a bare High/Medium/Low with no noun.
  const associationLabel = {
    Clean: "No collision risk",
    Minor: "Minor collision risk",
    Hard: "High collision risk",
  }[verdict]
  const associationChipClass = {
    Clean: CHIP_GREEN,
    Minor: CHIP_AMBER,
    Hard: CHIP_RED,
  }[verdict]

  const availabilityCopy =
    availableDomains === totalDomains
      ? "full availability"
      : availableDomains >= totalDomains / 2
        ? "strong availability"
        : "weak availability"

  // What to do, in the order people decide: the .com first, then
  // whether chatbots already tie the name to something else.
  const com = report.domains.find((d) => d.tld === "com")
  const comFree = com?.status === "available"
  const handleTaken = report.socials.filter((s) => s.status === "taken").length
  const step = comFree
    ? verdict === "Hard"
      ? {
          title: "The .com is free, but read the AI tab first",
          body: "This name collides with something that already exists. Check what the chatbots say before you commit.",
        }
      : {
          title: "Register the .com now",
          body:
            handleTaken > 0
              ? `${handleTaken} social ${handleTaken === 1 ? "handle is" : "handles are"} already taken, so claim the rest soon.`
              : "Then claim the handles before someone else does.",
        }
    : freeDomains.length > 0
      ? {
          title: "The .com is not available",
          body: `${freeDomains
            .slice(0, 3)
            .map((d) => `.${d.tld}`)
            .join(
              ", "
            )}${freeDomains.length > 3 ? ` and ${freeDomains.length - 3} more` : ""} ${freeDomains.length === 1 ? "is" : "are"} free if that works for your business.`,
        }
      : {
          title: "Every domain we checked is taken",
          body: "Only keep this name if you can buy one, or pick another from your results.",
        }
  const summaryText = [
    `${nameItem.name}: ${report.overall_score}/100 (${toTier(report.overall_risk_level)})`,
    `Domains free: ${freeDomains.length ? freeDomains.map((d) => d.domain).join(", ") : "none"}`,
    `Handles open: ${availableSocials} of ${totalSocials}`,
    `Chatbots tie it to something else: ${associating} of ${report.ai.length}`,
    step.title + ". " + step.body,
  ].join("\n")

  // Move through the shortlist in the order the results list shows
  // them, so deciding is one click per name, not back and forth.
  const ranked = search.names
    .filter((item) => item.latest_check)
    .sort(
      (a, b) =>
        (b.latest_check?.overall_score ?? 0) -
        (a.latest_check?.overall_score ?? 0)
    )
  const at = ranked.findIndex((item) => item.id === nameItem.id)
  const neighbour = (index: number) => {
    const item = ranked[index]
    if (!item) return null
    return {
      name: item.name,
      href: `/dashboard/history/${id}/results/${encodeURIComponent(item.name)}${backSuffix ? `?${backSuffix}` : ""}`,
    }
  }
  const previous = at > 0 ? neighbour(at - 1) : null
  const next = at >= 0 ? neighbour(at + 1) : null

  return (
    <>
      <section className="px-4 pt-10 pb-5">
        <div className="mx-auto max-w-7xl space-y-8">
          <Suspense fallback={null}>
            <PaymentFlag />
          </Suspense>
          <Breadcrumb>
            <BreadcrumbList className="flex-nowrap">
              <BreadcrumbItem>
                <BreadcrumbLink href="/dashboard" className="text-primary">
                  Dashboard
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbLink
                  href="/dashboard/history"
                  className="text-primary"
                >
                  History
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbLink
                  href={backHref}
                  className="truncate text-primary"
                >
                  {search.query}
                </BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem className="min-w-0">
                <BreadcrumbPage className="truncate">
                  {nameItem.name}
                </BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>

          <Card>
            <CardHeader className="text-center">
              <Avatar size="lg" className="mx-auto">
                <AvatarImage
                  src={`https://api.dicebear.com/10.x/shapes/svg?seed=${encodeURIComponent(nameItem.name)}`}
                  alt={nameItem.name}
                />
                <AvatarFallback className="font-heading text-2xl">
                  {nameItem.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="flex items-center justify-center gap-2">
                <CardTitle className="text-3xl md:text-4xl">
                  {nameItem.name}
                </CardTitle>
                <WatchButton
                  name={nameItem.name}
                  searchId={id}
                  watchId={existingWatch?.id ?? null}
                />
              </span>
              {nameItem.about ? (
                <p className="mx-auto max-w-prose text-3xl text-muted-foreground">
                  {nameItem.about}
                </p>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Generated for &apos;{search.query}&apos;
                </p>
              )}
              <p className="text-sm text-muted-foreground">
                Searched {formatDateTime(search.created_at)}
              </p>
            </CardHeader>
            <CardContent className="space-y-5 text-center">
              <div className="flex flex-col items-center gap-2">
                <ScoreGauge
                  score={report.overall_score}
                  tier={toTier(report.overall_risk_level)}
                />
                <TierBadge tier={toTier(report.overall_risk_level)} />
                <p className="text-xs text-muted-foreground">
                  {RISK_COPY[verdict]}
                </p>
              </div>
              <BuyReportButton />
            </CardContent>
          </Card>

          {report.overall_score >= 80 ? (
            <div className="space-y-2 border p-4 text-center sm:p-5">
              <p className="font-heading text-xl font-semibold">A keeper.</p>
              <p className="mx-auto max-w-prose text-sm text-muted-foreground">
                Scores this high are rare. Star the name above to keep watching
                it for free, and grab a report pack whenever you want fresh
                checks later.{" "}
                <Link
                  href="/dashboard/billing"
                  className="text-primary underline"
                >
                  See report packs
                </Link>
              </p>
              {firstFree ? (
                <p className="flex flex-wrap items-center justify-center gap-2 text-sm">
                  <DomainChip
                    name={nameItem.name}
                    tld={firstFree.tld}
                    status="available"
                    placement="keeper-card"
                  />
                  <span className="text-muted-foreground">
                    was free when this check ran. Grab it while it lasts.
                  </span>
                </p>
              ) : null}
            </div>
          ) : null}

          <Tabs defaultValue="overview">
            <div className="max-w-full scrollbar-none overflow-x-auto pb-1">
              <TabsList variant="line">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="domains">Domains</TabsTrigger>
                <TabsTrigger value="social-handles">Social Handles</TabsTrigger>
                <TabsTrigger value="ai-association">AI Association</TabsTrigger>
                <TabsTrigger value="apps">Apps</TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="overview">
              <Card size="sm">
                <CardContent className="space-y-5">
                  <div className="grid gap-px border border-border bg-border sm:grid-cols-3">
                    <CheckTile
                      icon={GlobeIcon}
                      label="Domains"
                      available={availableDomains}
                      total={totalDomains}
                      caption="available"
                      chip={domainStatus.status}
                      chipClass={domainStatus.chipClass}
                    />
                    <CheckTile
                      icon={AtSignIcon}
                      label="Social handles"
                      available={availableSocials}
                      total={totalSocials}
                      caption="open"
                      chip={socialStatus.status}
                      chipClass={socialStatus.chipClass}
                    />
                    <CheckTile
                      icon={AiBrain02Icon}
                      label="AI association"
                      available={associating}
                      total={report.ai.length}
                      caption={
                        associating === 1
                          ? "model knows this name"
                          : "models already know this name"
                      }
                      chip={associationLabel}
                      chipClass={associationChipClass}
                    />
                  </div>

                  <div className="space-y-4 border border-border bg-muted/50 p-6">
                    <div className="space-y-1">
                      <p className="text-[0.625rem] font-medium tracking-widest text-muted-foreground uppercase">
                        What to do next
                      </p>
                      <p className="font-heading text-2xl">{step.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {step.body}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {freeDomains.slice(0, 3).map((domain) => (
                        <DomainChip
                          key={domain.domain}
                          name={domain.domain.slice(
                            0,
                            domain.domain.lastIndexOf(".")
                          )}
                          tld={domain.tld}
                          status="available"
                          placement="report-domains"
                          size="md"
                        />
                      ))}
                      <CopySummaryButton text={summaryText} />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 border border-dashed p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                      Want the raw results to register with confidence? The full
                      report has every check behind this score.
                    </p>
                    <div className="shrink-0">
                      <BuyReportButton label="Buy report" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="domains">
              <Card size="sm">
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Domain</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-end">Checked</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.domains.map((domain) => {
                        const dot = domain.domain.lastIndexOf(".")
                        return (
                          <TableRow key={domain.domain}>
                            <TableCell>
                              <DomainChip
                                name={domain.domain.slice(0, dot)}
                                tld={domain.domain.slice(dot + 1)}
                                status={domain.status}
                                placement="report-domains"
                                size="sm"
                              />
                            </TableCell>
                            <TableCell>
                              <span
                                className={
                                  domain.status === "available"
                                    ? "font-medium text-green-600"
                                    : "text-muted-foreground"
                                }
                              >
                                {domain.status.replace("_", " ")}
                              </span>
                            </TableCell>
                            <TableCell className="text-end">
                              <span className="text-xs text-muted-foreground">
                                {formatDateTime(domain.checked_at)}
                              </span>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="social-handles">
              <Card size="sm">
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Platform</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-end">Checked</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {report.socials.map((social) => (
                        <TableRow key={social.platform}>
                          <TableCell>
                            <span className="flex items-center gap-2">
                              <SocialIcon
                                platform={social.platform}
                                className="size-4 shrink-0 text-muted-foreground"
                              />
                              <span className="font-medium capitalize">
                                {social.platform}{" "}
                                <span className="text-muted-foreground">
                                  @{social.handle}
                                </span>
                              </span>
                            </span>
                          </TableCell>
                          <TableCell>
                            {isSelfCheck(social) ? (
                              <a
                                href={`https://www.instagram.com/${encodeURIComponent(social.handle)}/`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-primary underline underline-offset-4"
                              >
                                Check it yourself
                              </a>
                            ) : (
                              <span
                                className={
                                  social.status === "available"
                                    ? "font-medium text-green-600"
                                    : "text-muted-foreground"
                                }
                              >
                                {social.status.replace("_", " ")}
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-end">
                            <span className="text-xs text-muted-foreground">
                              {formatDateTime(social.checked_at)}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {report.socials.some(isSelfCheck) ? (
                    <p className="pt-3 text-xs text-muted-foreground">
                      Instagram gives no reliable answer to an automated check,
                      so open the profile to see. It does not affect the score.
                    </p>
                  ) : null}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="apps">
              <Card size="sm">
                <CardContent>
                  <AppStoreMatches name={nameItem.name} apps={report.apps} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ai-association">
              <Card size="sm">
                <CardContent className="space-y-5">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge className={VERDICT_COLORS[verdict]}>{verdict}</Badge>
                    <p className="text-sm text-muted-foreground">
                      {report.judgment}
                    </p>
                  </div>

                  <Separator />

                  <ul className="divide-y divide-border border-y">
                    {report.ai.map((row, index) => (
                      <li
                        key={`${row.model ?? "unknown"}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="font-mono text-xs text-muted-foreground">
                            {row.model ?? "unknown model"}
                          </p>
                          <p className="text-sm" title={row.error ?? undefined}>
                            {row.error
                              ? "Couldn't check this model"
                              : (row.association ?? "No strong association")}
                          </p>
                          {row.similar_brands?.length ? (
                            <p className="text-xs text-muted-foreground">
                              Similar names:{" "}
                              {row.similar_brands
                                .map((brand) =>
                                  brand.what
                                    ? `${brand.name} (${brand.what})`
                                    : brand.name
                                )
                                .join(", ")}
                            </p>
                          ) : null}
                        </div>
                        <p className="shrink-0 text-end">
                          {row.error ? (
                            <span className="text-xs text-muted-foreground">
                              Not reported
                            </span>
                          ) : typeof row.collision_confidence === "number" ? (
                            <>
                              <span className="font-medium tabular-nums">
                                {row.collision_confidence}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                /100 confidence
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-muted-foreground">
                              Confidence not reported
                            </span>
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {previous || next ? (
            <nav
              aria-label="Move between names"
              className="flex items-stretch justify-between gap-3 border-t pt-6"
            >
              {previous ? (
                <Button
                  asChild
                  variant="outline"
                  className="h-auto min-w-0 flex-1 justify-start py-3"
                >
                  <Link href={previous.href}>
                    <HugeiconsIcon
                      icon={ArrowLeft01Icon}
                      className="size-4 shrink-0"
                    />
                    <span className="min-w-0 text-left">
                      <span className="block text-[0.625rem] tracking-widest text-muted-foreground uppercase">
                        Higher score
                      </span>
                      <span className="block truncate">{previous.name}</span>
                    </span>
                  </Link>
                </Button>
              ) : (
                <span className="flex-1" />
              )}
              {next ? (
                <Button
                  asChild
                  variant="outline"
                  className="h-auto min-w-0 flex-1 justify-end py-3"
                >
                  <Link href={next.href}>
                    <span className="min-w-0 text-right">
                      <span className="block text-[0.625rem] tracking-widest text-muted-foreground uppercase">
                        Next name
                      </span>
                      <span className="block truncate">{next.name}</span>
                    </span>
                    <HugeiconsIcon
                      icon={ArrowRight01Icon}
                      className="size-4 shrink-0"
                    />
                  </Link>
                </Button>
              ) : (
                <span className="flex-1" />
              )}
            </nav>
          ) : null}
        </div>
      </section>
    </>
  )
}
