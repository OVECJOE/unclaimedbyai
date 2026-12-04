/** What the extension and the bot look like in use, with made-up names. */

export function RightClickPicture() {
  return (
    <div className="space-y-3 font-sans">
      <p className="leading-7">
        Notes for Friday. So far we like{" "}
        <mark className="bg-primary/20 px-1 text-foreground">Tallyfox</mark>,
        but nobody has looked yet.
      </p>
      <div className="ml-auto w-fit border bg-background shadow-lg">
        <p className="bg-primary px-3 py-2 text-primary-foreground">
          Check &ldquo;Tallyfox&rdquo;
        </p>
        <p className="px-3 py-2">Save &ldquo;Tallyfox&rdquo; to my shortlist</p>
      </div>
    </div>
  )
}

export function ChatPicture() {
  return (
    <div className="space-y-3 font-sans">
      <p className="ml-auto w-fit max-w-[85%] bg-primary px-3 py-2 text-primary-foreground">
        A budgeting app for creatives
      </p>
      <div className="w-fit max-w-[85%] space-y-1 bg-muted px-3 py-2">
        <p className="font-semibold">Names for your idea</p>
        <p>Ledgerly</p>
        <p>Tallyfox</p>
        <p className="text-muted-foreground">
          Tap one to check the rest of it.
        </p>
      </div>
    </div>
  )
}
