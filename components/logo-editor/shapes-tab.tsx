"use client"

import ShapePad from "@/components/logo-editor/shape-pad"
import { TabsContent } from "@/components/ui/tabs"
import type { Design } from "@/lib/wordmark"

/** Recolour, hide or move single shapes of the symbol. */
export default function ShapesTab({
  name,
  draft,
  colours,
  set,
}: {
  name: string
  draft: Design
  colours: { bg: string; ink: string; accent: string }
  set: (patch: Partial<Design>) => void
}) {
  return (
    <TabsContent value="shapes" className="mt-4">
      {draft.art ? (
        <p className="text-sm text-muted-foreground">
          This logo has a drawn symbol, so its shapes cannot be edited one by
          one. You can still change the look, colours and pixels.
        </p>
      ) : (
        <ShapePad
          name={name}
          draft={draft}
          colours={colours}
          onChange={(shapes) => set({ shapes })}
        />
      )}
    </TabsContent>
  )
}
