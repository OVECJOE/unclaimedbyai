import { Button } from "@/components/ui/button"

/** A titled block of controls. */
export function Group({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
        {title}
      </h3>
      {children}
    </section>
  )
}

export function Option({
  active,
  onClick,
  children,
  className,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <Button
      variant={active ? "default" : "outline"}
      aria-pressed={active}
      onClick={onClick}
      className={className}
    >
      {children}
    </Button>
  )
}
