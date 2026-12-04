"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { approveExtension, approveTelegram } from "@/lib/connect"
import { toastApiError } from "@/lib/api-errors"

const COPY = {
  extension: {
    title: "Connect the browser extension?",
    does: "It will be able to use your account: make searches, run checks, spend your credits and manage your watchlist.",
  },
  telegram: {
    title: "Connect your Telegram?",
    does: "The bot will use your account: make searches, run checks and spend your credits. You confirm once more in Telegram.",
  },
}

export default function ConnectCard({
  to,
  email,
  redirectUri,
  state,
}: {
  to: keyof typeof COPY
  email: string
  redirectUri?: string
  state?: string
}) {
  const [busy, setBusy] = useState(false)
  // The extension opens this page itself and says where to answer.
  const stranded = to === "extension" && !(redirectUri && state)

  async function connect() {
    setBusy(true)
    try {
      const target =
        to === "telegram"
          ? (await approveTelegram()).url
          : (await approveExtension(redirectUri!, state!)).redirect
      window.location.assign(target)
    } catch (error) {
      toastApiError(error, "Couldn't connect. Try again.")
      setBusy(false)
    }
  }

  return (
    <div
      data-field-avoid
      className="mx-auto max-w-md space-y-5 border bg-background p-6 sm:p-8"
    >
      <h1 className="font-heading text-4xl leading-tight">{COPY[to].title}</h1>
      <p className="text-muted-foreground">
        You are signed in as <span className="text-foreground">{email}</span>.
      </p>
      <p className="text-sm text-muted-foreground">
        {stranded
          ? "Open the extension and press Sign in. It brings you back here."
          : COPY[to].does}
      </p>
      {stranded ? null : (
        <Button
          size="lg"
          className="w-full"
          disabled={busy}
          onClick={() => void connect()}
        >
          {busy ? "Connecting…" : "Connect"}
        </Button>
      )}
      <p className="text-xs text-muted-foreground">
        Close this page if you did not ask to connect.
      </p>
    </div>
  )
}
