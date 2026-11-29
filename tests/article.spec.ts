import { expect, test } from '@playwright/test'

test('記事一覧にある記事を開けて共有画像を取得できる', async ({ page, request }) => {
  await page.goto('/posts')
  const paths = await page
    .locator('.entry-link')
    .evaluateAll((links) => links.map((link) => new URL((link as HTMLAnchorElement).href).pathname))
  expect(paths.length).toBeGreaterThan(0)
  for (const path of paths) {
    const response = await request.get(path)
    expect(response.ok(), `${path} should load`).toBe(true)
    expect(await response.text()).toContain('property="og:image"')
  }
})

test('記事の遷移・再読込・本文要素', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/posts')
  const postCount = await page.locator('.entry-link').count()
  await page.getByRole('link', { name: /個人サイトをリニューアルしました/ }).click()
  await expect(page).toHaveURL(/\/posts\/renewal$/)
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    '個人サイトをリニューアルしました',
  )
  await expect(page.locator('article h1')).toHaveCount(1)
  const postDates = page.locator('.article-meta time')
  await expect(postDates).toHaveCount(2)
  await expect(postDates.nth(0)).toHaveAttribute('title', 'Published')
  await expect(postDates.nth(0)).toHaveAttribute('aria-label', 'Published: 2026.10.11')
  await expect(postDates.nth(1)).toHaveAttribute('title', 'Updated')
  await expect(postDates.nth(1)).toHaveAttribute('aria-label', 'Updated: 2026.11.19')
  await expect(page.locator('.article-meta svg')).toHaveCount(2)
  const toc = page.locator('.article-toc')
  await expect(toc).toBeVisible()
  await expect(toc).toHaveJSProperty('open', test.info().project.name !== 'mobile')
  if (test.info().project.name === 'mobile') await toc.locator('summary').click()
  await expect(toc.getByRole('link', { name: /デザインの刷新/ })).toBeVisible()
  await toc.getByRole('link', { name: /コンテンツの拡充/ }).click()
  await expect.poll(() => decodeURIComponent(new URL(page.url()).hash)).toBe('#コンテンツの拡充')
  await expect(page.locator('#コンテンツの拡充')).toBeInViewport()
  const photo = page.getByRole('img', { name: 'wing(ui) のカラースキームとアバターの写真' })
  await photo.scrollIntoViewIfNeeded()
  await expect
    .poll(() => photo.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          document.documentElement.dataset.copiedUrl = text
        },
      },
    })
  })
  await page.getByRole('button', { name: 'Copy link' }).click()
  await expect(page.getByRole('status').last()).toHaveText('Link copied.')
  expect(await page.evaluate(() => document.documentElement.dataset.copiedUrl)).toBe(
    new URL('/posts/renewal', page.url()).href,
  )
  await expect(page.getByRole('navigation', { name: 'Adjacent posts' })).toHaveCount(
    postCount > 1 ? 1 : 0,
  )
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.getByRole('link', { name: 'Posts', exact: true }).click()
  await expect(page).toHaveURL(/\/posts$/)
  expect(errors).toEqual([])
})

test('目次の番号・ホバーと右サイドバーの追従配置', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.setViewportSize({ width: 1280, height: 900 })
  await page.goto('/posts/renewal')
  const toc = page.locator('.article-toc')
  const sections = toc.locator('nav > ul > li > a')
  await expect(sections.first().locator('.toc-number')).toHaveText('1.')
  await expect(sections.nth(1).locator('.toc-number')).toHaveText('2.')
  const first = sections.first()
  expect(await first.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('none')
  expect(
    Number(await first.locator('.toc-number').evaluate((el) => getComputedStyle(el).fontWeight)),
  ).toBeGreaterThanOrEqual(600)
  await first.hover()
  expect(await first.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('none')
  expect(await first.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(132, 59, 81)')

  const geometry = await page.evaluate(() => {
    const article = document.querySelector('article')!.getBoundingClientRect()
    const rail = document.querySelector('.toc-placement')!.getBoundingClientRect()
    return {
      articleCenter: article.left + article.width / 2,
      articleRight: article.right,
      railLeft: rail.left,
      railRight: rail.right,
      railWidth: rail.width,
    }
  })
  expect(Math.abs(geometry.articleCenter - 640)).toBeLessThan(1)
  expect(geometry.railLeft - geometry.articleRight).toBeGreaterThanOrEqual(24)
  expect(geometry.railWidth).toBe(240)
  expect(geometry.railRight).toBeLessThanOrEqual(1280)
  await page.evaluate(() => window.scrollTo(0, 1100))
  await expect.poll(async () => Math.round((await toc.boundingBox())!.y)).toBe(24)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)

  await page.setViewportSize({ width: 1200, height: 900 })
  expect(
    await page.evaluate(() => getComputedStyle(document.querySelector('.toc-placement')!).position),
  ).not.toBe('absolute')
})

test('Markdown画像を共通モーダルで拡大できる', async ({ page }) => {
  await page.goto('/posts/renewal')
  await page.waitForFunction(() => '__vue_app__' in document.getElementById('__nuxt')!)
  const dialog = page.getByRole('dialog', { name: 'Image preview' })
  await expect(page.locator('dialog img')).toHaveCount(0)
  const name = 'wing(ui) のカラースキームとアバターの写真'
  const markdownImage = page.getByRole('button', { name: `View larger image: ${name}` })
  // Article images can hydrate a moment after the app mounts, so the first click is retried.
  await expect(async () => {
    await markdownImage.click()
    await expect(dialog).toBeVisible({ timeout: 1000 })
  }).toPass()
  await expect(dialog.locator('.image-caption')).toHaveCount(0)
  await expect(dialog.getByRole('img', { name })).toBeVisible()
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden')
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(page.locator('dialog img')).toHaveCount(0)
  await expect(markdownImage).toBeFocused()
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('')

  await markdownImage.click()
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(dialog).toBeHidden()
  await expect(markdownImage).toBeFocused()
  await markdownImage.click()
  await page.mouse.click(4, 4)
  await expect(dialog).toBeHidden()
  await expect(markdownImage).toBeFocused()
})
