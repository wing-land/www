import { readdirSync } from 'node:fs'

const galleryRoutes = readdirSync(new URL('./content/gallery/', import.meta.url))
  .filter((name) => name.endsWith('.yml'))
  .map((name) => `/gallery/${encodeURIComponent(name.slice(0, -4))}`)

export default defineNuxtConfig({
  compatibilityDate: '2026-10-04',
  extends: ['@wing-land/ui/nuxt'],
  devtools: { enabled: true },
  modules: ['@nuxt/content', '@nuxt/image', '@nuxt/eslint'],
  image: {
    none: {},
    vercel: { formats: ['image/webp'] },
  },
  wingUi: {
    css: { base: true, prose: true },
    font: true,
    timeZone: 'Asia/Tokyo',
    colorMode: true,
  },
  app: {
    head: {
      htmlAttrs: { lang: 'ja' },
      titleTemplate: '%s | wing(land)',
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico', sizes: '48x48' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png', sizes: '180x180' },
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: 'Posts | wing(land)',
          href: '/posts/feed.xml',
        },
        {
          rel: 'alternate',
          type: 'application/rss+xml',
          title: 'Gallery | wing(land)',
          href: '/gallery/feed.xml',
        },
      ],
    },
  },
  content: { build: { markdown: { toc: { depth: 3 } } } },
  // Serve IPX responses directly so the MIME type follows the output format.
  routeRules: {
    '/_ipx/**': { prerender: false },
    // Show the feeds in the browser instead of downloading them (see server/utils/rss.ts).
    '/posts/feed.xml': { headers: { 'content-type': 'application/xml; charset=utf-8' } },
    '/gallery/feed.xml': { headers: { 'content-type': 'application/xml; charset=utf-8' } },
  },
  nitro: {
    // Nitroの自動選択では22.xになるため、ビルド環境と実行環境を揃える。
    vercel: { functions: { runtime: 'nodejs24.x' } },
    prerender: {
      routes: [
        '/',
        '/profile',
        '/posts',
        '/gallery',
        '/posts/feed.xml',
        '/gallery/feed.xml',
        ...galleryRoutes,
      ],
      crawlLinks: true,
    },
  },
})
