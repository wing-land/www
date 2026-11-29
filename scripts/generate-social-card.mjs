import { readFile, readdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname, join, dirname, normalize } from 'node:path'
import { chromium } from '@playwright/test'
import YAML from 'yaml'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const galleryAlbums = (
  await Promise.all(
    (await readdir(join(root, 'content/gallery')))
      .filter((name) => name.endsWith('.yml'))
      .map(async (name) => ({
        ...YAML.parse(await readFile(join(root, 'content/gallery', name), 'utf8')),
        stem: `gallery/${name.slice(0, -4)}`,
      })),
  )
).sort((a, b) => a.order - b.order || a.stem.localeCompare(b.stem))
const publicDirectory = join(root, '.output/public')
await readFile(join(publicDirectory, 'index.html')).catch(() => {
  throw new Error('Build the site first: the card is taken from .output/public/index.html.')
})
const contentTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ico': 'image/x-icon',
}

// Shoots the real home page cover from the prerendered build, so the card follows the design.
// JavaScript bundles are blocked so the page never hydrates; the inline reveal script still runs.
async function captureCover(browser) {
  const context = await browser.newContext({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
    colorScheme: 'light',
    reducedMotion: 'reduce',
  })
  try {
    const page = await context.newPage()
    await page.route('https://social.local/**', async (route) => {
      const { pathname } = new URL(route.request().url())
      if (pathname.endsWith('.js')) return route.abort()
      const file = normalize(
        join(publicDirectory, pathname.endsWith('/') ? `${pathname}index.html` : pathname),
      )
      if (!file.startsWith(publicDirectory)) return route.abort()
      try {
        const body = await readFile(file)
        await route.fulfill({
          body,
          contentType: contentTypes[extname(file)] ?? 'application/octet-stream',
        })
      } catch {
        await route.fulfill({ status: 404 })
      }
    })
    await page.goto('https://social.local/')
    await page.waitForSelector('.cover-wrap[data-cover-ready]')
    // Keep only the cover and fit its scene to the card, cropping the wide scene at both sides.
    await page.evaluate(() => {
      const wrap = document.querySelector('.cover-wrap')
      document.body.replaceChildren(wrap)
      const style = document.createElement('style')
      // !important beats the component's scoped selectors.
      style.textContent = `
        html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; }
        .cover-wrap, .cover { width: 1200px !important; height: 630px !important; aspect-ratio: auto !important; }
        .stage { right: auto !important; left: -110px !important; width: calc(630px * 2440 / 1080) !important; }
        .scroll-cue { display: none !important; }
      `
      document.head.append(style)
    })
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({
      path: join(root, 'public/images/cover/studio-social.jpg'),
      type: 'jpeg',
      quality: 90,
    })
  } finally {
    await context.close()
  }
}

const browser = await chromium.launch()
try {
  await captureCover(browser)
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  })
  for (const album of galleryAlbums) {
    const source = album.photos[0].src.replace(/^\//, '')
    const image = await readFile(join(root, 'public', source))
    await page.setContent(`
      <style>
        html, body { width: 1200px; height: 630px; margin: 0; overflow: hidden; }
        img { display: block; width: 1200px; height: 630px; object-fit: cover; }
      </style>
      <img src="data:image/webp;base64,${image.toString('base64')}" alt="">
    `)
    await page.screenshot({
      path: join(root, 'public', album.socialImage.replace(/^\//, '')),
      type: 'jpeg',
      quality: 90,
    })
  }

  await page.close()
} finally {
  await browser.close()
}
