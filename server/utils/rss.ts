import { site } from '#shared/site'

export interface RssItem {
  title: string
  path: string
  description?: string
  /** `YYYY-MM-DD`, read as midnight in Japan. */
  publishedAt: string
  categories?: readonly string[]
}

export interface RssChannel {
  title: string
  description: string
  /** Page the feed belongs to, such as `/posts`. */
  path: string
  /** Where the feed itself is served, such as `/posts/feed.xml`. */
  feedPath: string
  items: readonly RssItem[]
}

/**
 * Browsers download `application/rss+xml` but show `application/xml` in the tab, so the feeds use
 * the latter. Readers find them through `<link rel="alternate" type="application/rss+xml">`.
 */
export const feedContentType = 'application/xml; charset=utf-8'

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}

function toRfc822(date: string) {
  return new Date(`${date}T00:00:00+09:00`).toUTCString()
}

function element(name: string, value: string | undefined) {
  return value ? `<${name}>${escapeXml(value)}</${name}>` : ''
}

/** Builds an RSS 2.0 document. Items are listed newest first. */
export function renderRss(channel: RssChannel) {
  const items = [...channel.items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
  const lastBuildDate = items[0] ? toRfc822(items[0].publishedAt) : undefined
  const feedUrl = new URL(channel.feedPath, site.origin).href
  const body = items
    .map((item) => {
      const url = new URL(item.path, site.origin).href
      return [
        '<item>',
        element('title', item.title),
        element('link', url),
        `<guid isPermaLink="true">${escapeXml(url)}</guid>`,
        element('description', item.description),
        element('pubDate', toRfc822(item.publishedAt)),
        ...(item.categories ?? []).map((category) => element('category', category)),
        '</item>',
      ].join('')
    })
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
${element('title', channel.title)}
${element('link', new URL(channel.path, site.origin).href)}
${element('description', channel.description)}
${element('language', site.language)}
${element('lastBuildDate', lastBuildDate)}
<atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml"/>
${body}
</channel>
</rss>
`
}
