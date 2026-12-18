"use client"

import { useMemo, useState } from "react"
import { toast } from "sonner"
import ColoursTab from "@/components/logo-editor/colours-tab"
import LookTab from "@/components/logo-editor/look-tab"
import PixelsTab from "@/components/logo-editor/pixels-tab"
import Preview from "@/components/logo-editor/preview"
import ShapesTab from "@/components/logo-editor/shapes-tab"
import { useKeepEdit } from "@/components/logo-editor/use-keep-edit"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { shownDesign } from "@/components/report/wordmark"
import { useEdit } from "@/lib/logo-edit"
import { logo, type Design } from "@/lib/wordmark"

export type EditorTab = "style" | "colours" | "shapes" | "pixels"

/** Change how a name's logo looks: its typeface, layout and colours, single
 *  shapes of its drawn mark, and single pixels of the icon. Nothing is
 *  kept until the person saves. Anyone can use it, signed in or not. */
export default function LogoEditor({
  name,
  design,
  nameId,
  open,
  onOpenChange,
  tab = "style",
}: {
  name: string
  design?: Design | null
  /** The name's id when it is on a search, so the edit is kept on the
   *  server and follows the person to other devices and shared sheets. */
  nameId?: number
  tab?: EditorTab
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const edited = useEdit(name)
  const { saving, keep } = useKeepEdit(name, nameId)
  // Starts from exactly what is on the page. The editor only opens on a
  // name with a drawn mark.
  const [draft, setDraft] = useState<Design | null>(() => {
    const start = logo(name, shownDesign(design, edited))
    return start ? { ...start.settings, touch: start.touch } : null
  })
  const set = (patch: Partial<Design>) =>
    setDraft((d) => (d ? { ...d, ...patch } : d))
  const full = useMemo(() => (draft ? logo(name, draft) : null), [name, draft])

  async function finish(next: Design | null, message: string) {
    await keep(next)
    toast.success(message)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <DialogTitle>Edit the {name} logo</DialogTitle>
          <DialogDescription>
            Change the look, the colours, single shapes, or single pixels of the
            icon. Nothing is lost until you save.
          </DialogDescription>
        </DialogHeader>

        {draft && full ? (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
            <Preview name={name} full={full} />
            <Tabs defaultValue={tab} className="min-w-0">
              <TabsList>
                <TabsTrigger value="style">Look</TabsTrigger>
                <TabsTrigger value="colours">Colours</TabsTrigger>
                <TabsTrigger value="shapes">Shapes</TabsTrigger>
                <TabsTrigger value="pixels">Pixels</TabsTrigger>
              </TabsList>
              <LookTab name={name} draft={draft} set={set} />
              <ColoursTab draft={draft} colours={full.palette} set={set} />
              <ShapesTab
                name={name}
                draft={draft}
                colours={full.palette}
                set={set}
              />
              <PixelsTab name={name} draft={draft} set={set} />
            </Tabs>
          </div>
        ) : (
          <p className="text-muted-foreground">
            {name} has no logo yet. Once its logo is drawn, it can be changed
            here.
          </p>
        )}

        <DialogFooter className="gap-2 sm:justify-between">
          <Button
            variant="ghost"
            disabled={saving}
            onClick={() => void finish(null, "Back to the first logo.")}
          >
            Back to the first logo
          </Button>
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              disabled={saving || !draft}
              onClick={() =>
                void finish(
                  draft,
                  "Saved. Every place that shows this name uses it now."
                )
              }
            >
              {saving ? "Saving…" : "Save logo"}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
