"use client"

/**
 * Asked for at a visitor's second new logo: an email, then the code sent to
 * it. It keeps every logo they design for the name with that address, and
 * the design they asked for runs as soon as it is confirmed.
 */
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"
import { CodeAsk, EmailAsk } from "@/components/guest/email-gate"
import { useTurnstile } from "@/components/public/turnstile"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ApiError } from "@/lib/api"
import { toastApiError } from "@/lib/api-errors"
import { sendDesignCode, verifyDesignCode } from "@/lib/guest"

export default function KeepDesigns({
  name,
  open,
  onConfirmed,
  onClose,
}: {
  name: string
  open: boolean
  onConfirmed: () => void
  onClose: () => void
}) {
  const turnstile = useTurnstile("design_code", open)
  const [busy, setBusy] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [holder, setHolder] = useState<string | null>(null)
  const [resendIn, setResendIn] = useState(0)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [round, setRound] = useState(0)
  const [hasAccount, setHasAccount] = useState<string | null>(null)

  async function send(email: string) {
    setBusy(true)
    try {
      const sent = await turnstile.verify(
        (token) => sendDesignCode({ email, name, cf_turnstile_token: token }),
        { waitMs: 30000 }
      )
      if (!sent) {
        toast.error("The human check did not finish. Try again.")
        return
      }
      setSentTo(email)
      setHolder(sent.id)
      setResendIn(sent.resend_in)
      setCodeError(null)
      setRound((current) => current + 1)
      // Only ever sent by a local server that has no email set up.
      if (sent.debug_code) {
        toast.info(`Local code: ${sent.debug_code}`, { duration: 60000 })
      }
    } catch (error) {
      toastApiError(error, "The code didn't send. Try again.")
    } finally {
      setBusy(false)
    }
  }

  async function confirm(code: string) {
    if (!holder) return
    setBusy(true)
    setCodeError(null)
    try {
      const done = await verifyDesignCode(holder, code)
      if (done.state === "has_account") {
        setHasAccount(done.email)
        return
      }
      setSentTo(null)
      onConfirmed()
    } catch (error) {
      setCodeError(
        error instanceof ApiError
          ? error.message
          : "That didn't go through. Try again."
      )
      setResendIn(0)
      setRound((current) => current + 1)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Keep your logos for {name}</DialogTitle>
          <DialogDescription>
            {hasAccount
              ? `${hasAccount} already has an account. Sign in and your logos come with you.`
              : sentTo === null
                ? "Your email keeps every logo you design for it, and we send you the link to download the files free. No password."
                : `I sent a code to ${sentTo}. Type it and your next logo is on its way.`}
          </DialogDescription>
        </DialogHeader>
        {hasAccount ? (
          <Button asChild className="w-full">
            <Link href="/auth">Sign in</Link>
          </Button>
        ) : sentTo === null ? (
          <EmailAsk
            busy={busy}
            onSend={(email) => void send(email)}
            note="Free. No password. One email with your link, nothing else unless you ask."
          />
        ) : (
          <CodeAsk
            key={round}
            busy={busy}
            error={codeError}
            resendIn={resendIn}
            onCode={(code) => void confirm(code)}
            onResend={() => void send(sentTo)}
            onChangeEmail={() => {
              setSentTo(null)
              setCodeError(null)
            }}
          />
        )}
        {turnstile.widget}
      </DialogContent>
    </Dialog>
  )
}
