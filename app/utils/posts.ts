import type { UiEntryListItem } from '@wing-land/ui'

/** Turns content posts into UiEntryList items. Dates use the UI library's default format. */
export function toPostEntries(
  posts: readonly { path: string; title: string; description?: string; publishedAt: string }[],
): UiEntryListItem[] {
  return posts.map((post) => ({
    href: post.path,
    title: post.title,
    description: post.description,
    date: post.publishedAt,
  }))
}
