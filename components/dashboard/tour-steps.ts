import type { DriveStep } from "driver.js"

/**
 * The tour's choreography, one page at a time.
 *
 * driver.js only lives as long as one page's DOM, so the tour is cut
 * into two page-sized acts. The last step of the first carries
 * an onNextClick that navigates instead of advancing; the Tour mount
 * on the destination page rebuilds its steps from the pathname and
 * picks the tour up where the choreography left it. Elements are
 * addressed through data-tour attributes on the real components, so a
 * redesign moves the tour with the UI instead of breaking it.
 */

export const TOUR_ROUTES = {
  home: "/dashboard",
  watchlist: "/dashboard/watchlist",
} as const

type Navigate = (href: string) => void

/** The steps for a pathname; empty means the tour has no act here. */
export function stepsFor(pathname: string, navigate: Navigate): DriveStep[] {
  if (pathname === TOUR_ROUTES.home) return homeSteps(navigate)
  if (pathname === TOUR_ROUTES.watchlist) return watchlistSteps()
  return []
}

/** The sidebar is hidden below the md breakpoint, so its steps only run where it shows. */
function sidebarVisible(): boolean {
  return window.matchMedia("(min-width: 768px)").matches
}

function homeSteps(navigate: Navigate): DriveStep[] {
  const sidebar: DriveStep[] = sidebarVisible()
    ? [
        {
          element: '[data-tour="nav-idea-court"]',
          popover: {
            title: "Test the idea, not just the name",
            description:
              "Idea Court puts your idea on trial: it finds your real rivals, asks for evidence, and gives a verdict on whether it is worth building. Cases you start appear here.",
            side: "right",
            align: "start",
          },
        },
        {
          element: '[data-tour="nav-history"]',
          popover: {
            title: "Everything you have run",
            description:
              "Searches, checks, and cases in one list. Pin the ones you love, tick several to delete them, and open any search to ask for another round.",
            side: "right",
            align: "start",
          },
        },
      ]
    : []
  return [
    {
      element: '[data-tour="prompter"]',
      popover: {
        title: "Start with a brief",
        description:
          "Describe what you are building and press Generate. You watch the names being suggested and ranked, step by step, then ask for changes: two more rounds are free on each search, and anything you tell us, like shorter, no suffixes, a different feel, shapes the next names. Name mode checks one exact name instead.",
        side: "bottom",
        align: "center",
      },
    },
    ...sidebar,
    {
      element: '[data-tour="stats"]',
      popover: {
        title: "Your month at a glance",
        description:
          "Searches, checks, and credits. Every number links to the place you act on it, so a dry allowance is one click from a top-up.",
        side: "bottom",
        align: "center",
      },
    },
    {
      element: '[data-tour="activity"]',
      popover: {
        title: "Last 30 days",
        description:
          "Your searches and checks, day by day. The line climbs while you work and rests when you do not.",
        side: "left",
        align: "center",
        nextBtnText: "Next: keep a name",
        onNextClick: () => navigate(TOUR_ROUTES.watchlist),
      },
    },
  ]
}

function watchlistSteps(): DriveStep[] {
  return [
    {
      element: '[data-tour="watchlist-tabs"]',
      popover: {
        title: "Park a name, sleep at night",
        description:
          "Star any name you are considering. We recheck its domains and handles every few hours and email you the morning something changes. That is the whole loop: think, name, check, watch.",
        side: "top",
        align: "center",
        doneBtnText: "Start building",
      },
    },
  ]
}
