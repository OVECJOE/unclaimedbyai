import type { NotificationItem } from "@/lib/api"
import { saveNames, splitNames } from "./lists"
import { accessToken, refreshTokens } from "./token"

// Built by Vite's define — same source of truth as the panel.
const API = process.env.NEXT_PUBLIC_API_URL

const MENU_ID = "uba-screen-selection"
const SAVE_ID = "uba-save-selection"
const PAGE_ID = "uba-name-page"
const ALARM_ID = "uba-watch-poll"

chrome.runtime.onInstalled.addListener(() => {
  // Toolbar click opens the side panel, same surface as the context
  // menu — one UI to keep honest.
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch(() => {})
  // removeAll first: reloading an unpacked extension leaves the old
  // menu in place, and create() would then throw a duplicate-id error
  // taking down everything after it in this listener — the alarm.
  chrome.contextMenus.removeAll(() => {
    try {
      chrome.contextMenus.create({
        id: MENU_ID,
        title: 'Check "%s" with UnclaimedbyAI',
        contexts: ["selection"],
      })
      chrome.contextMenus.create({
        id: SAVE_ID,
        title: 'Save "%s" to my shortlist',
        contexts: ["selection"],
      })
      chrome.contextMenus.create({
        id: PAGE_ID,
        title: "Get name ideas from this page",
        contexts: ["page"],
      })
    } catch (error) {
      console.error("context menu create failed:", error)
    }
    // The daily engine: a watch sweep can free a .com or a handle while
    // the browser is open, and the badge is where that shows up.
    chrome.alarms.create(ALARM_ID, { periodInMinutes: 1 })
  })
})

/** Leave something for the panel. The stamp makes the same pick twice still
 *  count as a change. */
function hand(selection: string, intent: "text" | "page" | "check") {
  return chrome.storage.session.set({
    selection: selection.slice(0, 400),
    intent,
    pickedAt: Date.now(),
  })
}

/** Must run before any await: Chrome only opens the panel on a live click. */
function openPanel(target: { tabId: number } | { windowId: number }) {
  return chrome.sidePanel.open(target).catch(async (error: unknown) => {
    console.error("sidePanel.open failed, opening as a tab:", error)
    await chrome.tabs.create({ url: "index.html" })
  })
}

/** What the page says it is about. Runs inside the page. */
function describePage(): string {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="description"], meta[property="og:description"]'
  )?.content
  const text = [
    document.title,
    meta,
    document.querySelector("h1")?.textContent,
    ...[...document.querySelectorAll("p")]
      .slice(0, 6)
      .map((p) => p.textContent),
  ]
  const clean = text
    .map((part) => part?.replace(/\s+/g, " ").trim())
    .filter(Boolean)
  return [...new Set(clean)].join(". ").slice(0, 380)
}

async function namePage(tabId: number): Promise<void> {
  const [found] = await chrome.scripting
    .executeScript({ target: { tabId }, func: describePage })
    .catch(() => [])
  // Browser pages and the web store cannot be read; the box says so.
  const about = found?.result || "I could not read that page. It is about "
  await hand(`Something like this: ${about}`, "page")
}

/** The menu's own copy of a selection arrives on one line, which would run a
 *  list of names together, so it is read from the page where it can be. */
async function selected(tabId: number, fallback: string): Promise<string> {
  const [found] = await chrome.scripting
    .executeScript({
      target: { tabId },
      func: () => window.getSelection()?.toString() ?? "",
    })
    .catch(() => [])
  return found?.result?.trim() || fallback.trim()
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  const { menuItemId, selectionText = "" } = info
  if (tab?.id === undefined) return
  const tabId = tab.id
  if (menuItemId === PAGE_ID) {
    void openPanel({ tabId })
    void namePage(tabId)
  } else if (menuItemId === MENU_ID) {
    void openPanel({ tabId })
    void selected(tabId, selectionText).then((text) => hand(text, "text"))
  } else if (menuItemId === SAVE_ID) {
    void selected(tabId, selectionText).then((text) => {
      const names = splitNames(text)
      return saveNames(names.length ? names : [text.slice(0, 60)])
    })
  }
})

// Kept ahead of time, since asking when Enter is pressed would lose the
// gesture that opening the panel needs.
let windowId: number | undefined
void chrome.windows.getLastFocused().then((found) => (windowId = found.id))
chrome.windows.onFocusChanged.addListener((id) => {
  if (id !== chrome.windows.WINDOW_ID_NONE) windowId = id
})

chrome.omnibox.setDefaultSuggestion({
  description: "Check the name %s with UnclaimedbyAI",
})

chrome.omnibox.onInputEntered.addListener((text) => {
  const name = text.trim()
  if (!name) return
  if (windowId !== undefined) void openPanel({ windowId })
  else void chrome.tabs.create({ url: "index.html" })
  void hand(name, "check")
})

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === ALARM_ID) void pollWatches()
})

async function pollWatches(): Promise<void> {
  let token = await accessToken()
  if (!token) return
  try {
    const stored = await chrome.storage.local.get("afterId")
    const afterId = typeof stored.afterId === "number" ? stored.afterId : 0
    const ask = (bearer: string) =>
      fetch(`${API}/api/v1/notifications?after_id=${afterId}`, {
        headers: { Authorization: `Bearer ${bearer}` },
      })
    let res = await ask(token)
    if (res.status === 401) {
      // The token was refused: take a new one once, then give up till the
      // next alarm.
      token = await refreshTokens(token)
      if (!token) return
      res = await ask(token)
    }
    if (!res.ok) return
    const items = (await res.json()) as NotificationItem[]
    if (items.length === 0) return
    const { unseen = 0 } = await chrome.storage.local.get("unseen")
    const total = (typeof unseen === "number" ? unseen : 0) + items.length
    await chrome.storage.local.set({
      afterId: Math.max(afterId, ...items.map((item) => item.id)),
      unseen: total,
    })
    chrome.action.setBadgeBackgroundColor({ color: "#6d28d9" })
    chrome.action.setBadgeText({ text: String(Math.min(99, total)) })
  } catch {
    // Offline or mid-sleep: the next alarm tries again.
  }
}
