"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { Invite } from "@/lib/api"

/** Your link, and what it has earned. Copying it is the whole job. */
export default function InviteCard({ invite }: { invite: Invite }) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(invite.link)
      setCopied(true)
      toast.success("Link copied")
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error("Copy didn't work. Select the link and copy it.")
    }
  }

  return (
    <div className="space-y-4 border p-5">
      <div>
        <p className="font-heading text-2xl font-semibold">
          Invite a friend, you both get {invite.credits_each} credits
        </p>
        <p className="text-sm text-muted-foreground">
          Send your link. When a friend signs up from it, {invite.credits_each}{" "}
          credits land in both accounts. Up to {invite.cap} friends.
        </p>
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          readOnly
          value={invite.link}
          aria-label="Your invite link"
          onFocus={(event) => event.currentTarget.select()}
        />
        <Button onClick={() => void copy()} className="sm:shrink-0">
          {copied ? "Copied" : "Copy link"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        {invite.friends === 0
          ? "No friends have joined yet."
          : `${invite.friends} ${invite.friends === 1 ? "friend has" : "friends have"} joined. You earned ${invite.earned} credits.`}
      </p>
    </div>
  )
}
