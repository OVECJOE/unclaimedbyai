"use server"

import { revalidatePath } from "next/cache"

/**
 * Publishing, updating or unpublishing a page changes what the public
 * sees, so the cached copies are dropped at once instead of waiting out
 * their five minutes.
 */
export async function refreshIdeaPage(slug: string) {
  revalidatePath(`/ideas/${slug}`)
  revalidatePath("/ideas")
  revalidatePath("/sitemap.xml")
}
