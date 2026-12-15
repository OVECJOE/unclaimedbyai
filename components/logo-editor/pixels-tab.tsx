"use client"

import PixelPad from "@/components/logo-editor/pixel-pad"
import { TabsContent } from "@/components/ui/tabs"
import type { Design } from "@/lib/wordmark"

/** Touch up single pixels of the icon, which is also the favicon. */
export default function PixelsTab({
  name,
  draft,
  set,
}: {
  name: string
  draft: Design
  set: (patch: Partial<Design>) => void
}) {
  return (
    <TabsContent value="pixels" className="mt-4">
      <PixelPad
        name={name}
        draft={draft}
        onChange={(touch) => set({ touch })}
      />
    </TabsContent>
  )
}
