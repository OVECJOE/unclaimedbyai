import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, ArrowUpRight01Icon } from "@hugeicons/core-free-icons"
import { ScoreGauge } from "@/components/app/score-gauge"
import AppStoreMatches from "@/components/dashboard/app-store-matches"
import { WatchButton } from "@/components/dashboard/watch-button"
import ChatbotAnswers from "@/components/report/chatbot-answers"
import DomainBoard from "@/components/report/domain-board"
import HandleList from "@/components/report/handle-list"
import LiveLookups from "@/components/report/live-lookups"
import RunCheck from "@/components/report/run-check"
import ReportSection from "@/components/report/section"
import ReportSummary, { firstTab } from "@/components/report/summary"
import { TierBadge } from "@/components/tier-badge"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent } from "@/components/ui/tabs"
import { registrarLink } from "@/lib/affiliate"
import { getReport, getSearch, getSearchResults, listWatches } from "@/lib/api"
import { readReport } from "@/lib/report-view"
import { toTier } from "@/lib/result-mappers"
import { navigate } from "../router"
import { useLoad, Waiting } from "./parts"

async function load(searchId: number, name: string) {
  const search = await getSearch(searchId)
  const item = search.names.find(
    (entry) => entry.name.toLowerCase() === name.toLowerCase()
  )
  if (!item) throw new Error("That name is not in this search.")
  const latest = item.latest_check
  const [report, watches, results] = await Promise.all([
    latest ? getReport(latest.public_id) : null,
    listWatches().catch(() => null),
    latest ? null : getSearchResults(searchId, { q: item.name }),
  ])
  return {
    search,
    item,
    report,
    watch: watches?.items.find(
      (entry) => entry.name.toLowerCase() === item.name.toLowerCase()
    ),
    job: results?.pending.find((entry) => entry.id === item.id)?.job ?? null,
  }
}

export default function Report({
  searchId,
  name,
}: {
  searchId: number
  name: string
}) {
  const { data, error, retry } = useLoad(
    () => load(searchId, name),
    `report:${searchId}:${name}`
  )
  if (!data) return <Waiting error={error} retry={retry} />
  const { search, item, report, watch, job } = data
  const href = `/dashboard/history/${searchId}/results/${encodeURIComponent(item.name)}`
  const view = report ? readReport(report) : null
  const domain = `${item.name.toLowerCase().replace(/\s+/g, "")}.com`
  const buy =
    view?.com?.status === "available"
      ? (registrarLink("extension-panel", domain)?.href ??
        `https://www.namecheap.com/domains/registration/results.aspx?domain=${domain}`)
      : null
  const tier = report ? toTier(report.overall_risk_level) : null
  // A single checked name has no list of its own to go back to.
  const listed = search.names.length > 1

  return (
    <div className="space-y-4 px-4 pt-3 pb-6">
      <Button
        variant="ghost"
        size="sm"
        className="-ml-2 max-w-full justify-start"
        onClick={() =>
          navigate(listed ? `/dashboard/history/${searchId}` : "/dashboard")
        }
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} />
        <span className="truncate">{listed ? search.query : "Home"}</span>
      </Button>

      <div className="flex items-center justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <h1 className="font-heading text-5xl break-words">{item.name}</h1>
          {tier ? <TierBadge tier={tier} /> : null}
        </div>
        {report && tier ? (
          <ScoreGauge score={report.overall_score} tier={tier} />
        ) : null}
      </div>

      {report && view ? (
        <>
          <div className="flex items-center gap-2">
            {buy ? (
              <Button size="lg" className="flex-1" asChild>
                <a
                  href={buy}
                  target="_blank"
                  rel="sponsored noopener noreferrer"
                >
                  Get {domain}
                  <HugeiconsIcon icon={ArrowUpRight01Icon} />
                </a>
              </Button>
            ) : null}
            <WatchButton
              name={item.name}
              searchId={searchId}
              watchId={watch?.id}
            />
          </div>
          <LiveLookups key={`lookups-${report.id}`} nameId={item.id} />
          <Tabs key={report.id} defaultValue={firstTab(view)} className="gap-4">
            <ReportSummary view={view} />
            <TabsContent value="domains">
              <ReportSection
                id="domains"
                title="Web addresses"
                note="Tap one to see it at a registrar"
              >
                <DomainBoard view={view} />
              </ReportSection>
            </TabsContent>
            <TabsContent value="handles">
              <ReportSection
                id="handles"
                title="Social usernames"
                note={`${view.openHandles} free, ${view.takenHandles} taken`}
              >
                <HandleList name={item.name} socials={report.socials} />
              </ReportSection>
            </TabsContent>
            <TabsContent value="apps">
              <ReportSection id="apps" title="App stores">
                <AppStoreMatches name={item.name} apps={report.apps} />
              </ReportSection>
            </TabsContent>
            <TabsContent value="chatbots">
              <ReportSection id="chatbots" title="What chatbots think">
                <ChatbotAnswers
                  rows={report.ai}
                  chatbots={report.chatbots}
                  verdict={view.verdict}
                  answered={view.answered}
                />
              </ReportSection>
            </TabsContent>
          </Tabs>
          <p className="text-sm">{report.judgment}</p>
        </>
      ) : null}

      <RunCheck
        key={`${item.id}-${report?.attempt_no ?? 0}`}
        nameId={item.id}
        name={item.name}
        searchId={searchId}
        latestAttempt={report?.attempt_no ?? 0}
        reportHref={href}
        initialJob={job}
      />
      <p className="text-xs text-muted-foreground">
        No check can tell you a name is clear of trademarks. Search your
        trademark office before you commit.
      </p>
    </div>
  )
}
