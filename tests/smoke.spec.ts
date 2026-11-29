import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'
import YAML from 'yaml'

const profileData = YAML.parse(
  readFileSync(new URL('../content/profile.yml', import.meta.url), 'utf8'),
) as { history: { date: string; title: string }[] }

test('トップの導線と共通フッター', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Profile', exact: true })).toBeVisible()
  await expect(page.getByRole('link', { name: 'More about me' })).toHaveAttribute(
    'href',
    '/profile',
  )
  const accounts = page.getByRole('region', { name: 'Accounts' })
  await expect(accounts.getByRole('link')).toHaveCount(5)
  await expect(accounts.getByRole('link', { name: 'X: @snmyyz' })).toHaveAttribute(
    'href',
    'https://x.com/snmyyz',
  )
  await expect(accounts.getByRole('link', { name: 'Instagram: @snmyyz' })).toHaveAttribute(
    'href',
    'https://www.instagram.com/snmyyz/',
  )
  await expect(accounts.getByRole('link', { name: 'GitHub: @wing-land' })).toHaveAttribute(
    'href',
    'https://github.com/wing-land',
  )
  await expect(accounts.getByRole('link', { name: 'VRChat: wingland' })).toHaveAttribute(
    'href',
    'https://vrchat.com/home/user/usr_1508e241-730a-49fe-94cc-4ee0c58f0584',
  )
  await expect(
    accounts.getByRole('link', { name: 'Misskey: @r@virtualkemomimi.net' }),
  ).toHaveAttribute('href', 'https://virtualkemomimi.net/@r')
  const xAccount = accounts.getByRole('link', { name: 'X: @snmyyz' })
  await expect(xAccount.locator('.account-label')).toHaveCSS('text-decoration-line', 'none')
  await xAccount.hover()
  await expect(xAccount.locator('.account-label')).toHaveCSS('text-decoration-line', 'none')
  const recentPosts = page.getByRole('region', { name: 'Recent posts' })
  await expect(recentPosts.getByRole('link', { name: 'All posts' })).toHaveAttribute(
    'href',
    '/posts',
  )
  if (await recentPosts.locator('.entry-link').count()) {
    await expect(recentPosts.getByText('No posts yet.')).toHaveCount(0)
  } else {
    await expect(recentPosts.getByText('No posts yet.')).toBeVisible()
  }

  const footer = page.locator('footer')
  await expect(footer.locator('.footer-brand')).toContainText('wing(land)')
  await expect(footer.getByRole('link', { name: 'Source code' })).toHaveAttribute(
    'href',
    'https://github.com/wing-land/www-new',
  )
  const brandSize = await footer
    .locator('.footer-brand')
    .evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))
  const linkSize = await footer
    .getByRole('link', { name: 'Back to top' })
    .evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))
  expect(linkSize).toBeLessThan(brandSize)

  await footer.getByRole('link', { name: 'Back to top' }).click()
  await expect(page).toHaveURL(/#top$/)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
})

test('トップのAccountsは幅に応じて2列と1列に切り替わる', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const items = page.getByRole('region', { name: 'Accounts' }).locator('li')
  const positions = () =>
    items.evaluateAll((elements) =>
      elements.slice(0, 2).map((element) => {
        const { x, y } = element.getBoundingClientRect()
        return { x, y }
      }),
    )

  const wide = await positions()
  expect(wide[1].x).toBeGreaterThan(wide[0].x)
  expect(wide[1].y).toBe(wide[0].y)

  await page.setViewportSize({ width: 390, height: 844 })
  const narrow = await positions()
  expect(narrow[1].x).toBe(narrow[0].x)
  expect(narrow[1].y).toBeGreaterThan(narrow[0].y)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('公開ページの導線と記事一覧', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await page.getByRole('link', { name: 'Posts', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Posts' })).toBeVisible()
  await expect(page.getByRole('link', { name: /個人サイトをリニューアルしました/ })).toBeVisible()
  await page.getByRole('link', { name: 'Profile', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible()
  await page.getByRole('link', { name: 'Gallery', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Gallery' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
  expect(errors).toEqual([])
})

test('Profileの画像・名前・Accounts・経歴', async ({ page }) => {
  await page.goto('/profile')
  const avatar = page.getByRole('img', { name: "Portrait of wing's VRChat avatar" })
  await expect(avatar).toBeVisible()
  expect(await avatar.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0)
  // UiAvatar rounds its wrapper and clips the image.
  await expect(page.locator('.ui-avatar').first()).toHaveCSS('border-radius', '50%')
  await expect(page.getByRole('heading', { name: 'wing (wingland)' })).toBeVisible()
  const headingLink = page.getByRole('heading', { name: '取得資格' }).getByRole('link')
  await expect(headingLink).toHaveCSS('text-decoration-line', 'none')
  const accounts = page.getByRole('region', { name: 'Accounts' })
  await expect(accounts.getByRole('link')).toHaveCount(5)
  await expect(accounts.getByRole('link', { name: 'VRChat: wingland' })).toHaveAttribute(
    'href',
    /vrchat\.com\/home\/user\//,
  )
  const history = page.getByRole('region', { name: 'History' })
  if (profileData.history.length) {
    const dates = history.locator('time')
    await expect(dates).toHaveCount(profileData.history.length)
    for (const [index, item] of profileData.history.entries()) {
      await expect(dates.nth(index)).toHaveAttribute('datetime', item.date)
      await expect(dates.nth(index)).toHaveText(item.date.replaceAll('-', '.'))
      await expect(history.getByRole('heading', { name: item.title })).toBeVisible()
    }
  } else {
    await expect(history.getByText('No history yet.')).toBeVisible()
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('Posts一覧のホバーは背景とタイトル色を変え、下線は付けない', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/posts')
  const link = page.locator('.entry-link').first()
  const title = link.locator('.entry-title')
  await link.hover()
  expect(await title.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(132, 59, 81)')
  expect(await title.evaluate((el) => getComputedStyle(el).textDecorationLine)).toBe('none')
  await expect
    .poll(() => link.evaluate((el) => getComputedStyle(el).backgroundColor))
    .toBe('rgb(233, 233, 230)')
})

test('Postsのタグを選択してAllに戻せる', async ({ page }) => {
  await page.goto('/posts')
  const filters = page.getByRole('group', { name: 'Filter posts by tag' })
  await expect(filters.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
  await expect(filters.getByRole('button', { name: 'Web' })).toBeVisible()
  await filters.getByRole('button', { name: 'Web' }).click()
  await expect(filters.getByRole('button', { name: 'Web' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('link', { name: /個人サイトをリニューアルしました/ })).toBeVisible()
  await filters.getByRole('button', { name: 'All' }).click()
  await expect(filters.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true')
})

test('テーマ選択後もパネルを維持し、再読込後も設定を保持', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Theme' }).click()
  await page.getByRole('radio', { name: 'Dark', exact: true }).check()
  await expect(page.getByRole('group', { name: 'Theme' })).toBeVisible()
  await expect(page.locator('html')).toHaveClass(/dark/)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('group', { name: 'Theme' })).toHaveCount(0)
  await page.reload()
  await expect(page.locator('html')).toHaveClass(/dark/)
})

test('存在しない記事は404', async ({ request }) => {
  const response = await request.get('/posts/does-not-exist')
  expect(response.status()).toBe(404)
})

test('共有メタ情報とfaviconはSSRで配信される', async ({ request }) => {
  for (const [path, title, image] of [
    ['/', 'wing(land)', 'studio-social.jpg'],
    ['/posts/renewal', '個人サイトをリニューアルしました | wing(land)', 'studio-social.jpg'],
  ]) {
    const response = await request.get(path)
    const html = await response.text()
    expect(html).toContain(`property="og:title" content="${title}"`)
    expect(html).toContain(`property="og:url" content="https://wing.sz7.jp${path}"`)
    expect(html).toContain('name="twitter:card" content="summary_large_image"')
    expect(html).toContain(
      `property="og:image" content="https://wing.sz7.jp/images/cover/${image}"`,
    )
    expect(html).toContain('rel="icon" type="image/x-icon" href="/favicon.ico"')
  }
  expect((await request.get('/favicon.ico')).ok()).toBe(true)
  expect((await request.get('/images/cover/studio-social.jpg')).ok()).toBe(true)
  const homeHtml = await (await request.get('/')).text()
  expect(homeHtml).toContain('property="og:type" content="website"')
  const postHtml = await (await request.get('/posts/renewal')).text()
  expect(postHtml).toContain('property="og:type" content="article"')
  expect(postHtml).toMatch(/property="article:published_time" content="[^"]+"/)
  const galleryHtml = await (await request.get('/gallery')).text()
  expect(galleryHtml).toContain(
    'property="og:image" content="https://wing.sz7.jp/images/cover/studio-social.jpg"',
  )
})

test('テーマメニューのキーボード操作・外側操作・自動配色', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/')
  const trigger = page.getByRole('button', { name: /Theme/ })
  await expect(trigger).toHaveAccessibleName('Theme (current: System)')
  await trigger.focus()
  await trigger.press('ArrowDown')
  await expect(page.getByRole('radio', { name: 'System' })).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio', { name: 'Light', exact: true })).toBeChecked()
  await expect(trigger).toHaveAccessibleName('Theme (current: Light)')
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await trigger.click()
  await page.getByRole('radio', { name: 'System' }).check()
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(page.locator('html')).toHaveClass(/dark/)
  await expect(trigger).toHaveAttribute('aria-expanded', 'true')
  await page.getByRole('link', { name: 'Profile', exact: true }).focus()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  await trigger.click()
  await page.getByRole('heading', { level: 1 }).click()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

test('PostsとGalleryのRSSフィードを配信し、headから案内する', async ({ request }) => {
  for (const [path, page, item] of [
    ['/posts/feed.xml', '/posts', '/posts/renewal'],
    ['/gallery/feed.xml', '/gallery', '/gallery/komabasai-2026'],
  ]) {
    const response = await request.get(path)
    expect(response.ok(), `${path} should load`).toBe(true)
    expect(response.headers()['content-type']).toBe('application/xml; charset=utf-8')
    const xml = await response.text()
    expect(xml).toMatch(/^<\?xml version="1.0" encoding="UTF-8"\?>\s*<rss version="2.0"/)
    expect(xml).toContain(`<link>https://wing.sz7.jp${page}</link>`)
    expect(xml).toContain(`<atom:link href="https://wing.sz7.jp${path}" rel="self"`)
    expect(xml).toContain(`<link>https://wing.sz7.jp${item}</link>`)
    expect(xml).toMatch(/<pubDate>[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} [\d:]{8} GMT<\/pubDate>/)
  }
  const homeHtml = await (await request.get('/')).text()
  expect(homeHtml).toContain('type="application/rss+xml"')
  expect(homeHtml).toContain('href="/posts/feed.xml"')
  expect(homeHtml).toContain('href="/gallery/feed.xml"')
})

test('PostsとGalleryのタイトル横のRSSアイコンからフィードを開ける', async ({ page }) => {
  for (const [path, title] of [
    ['/posts', 'Posts'],
    ['/gallery', 'Gallery'],
  ]) {
    await page.goto(path)
    await page.waitForFunction(() => '__vue_app__' in document.getElementById('__nuxt')!)
    const feed = page.getByRole('link', { name: `${title} RSS feed` })
    await expect(feed).toHaveAttribute('href', `${path}/feed.xml`)
    await expect(feed).toHaveAttribute('target', '_blank')
    const [tab] = await Promise.all([page.context().waitForEvent('page'), feed.click()])
    await tab.waitForLoadState()
    expect(new URL(tab.url()).pathname).toBe(`${path}/feed.xml`)
    // Shown in the tab, not downloaded. Chromium may wrap the XML in its own viewer page.
    await expect
      .poll(() => tab.evaluate(() => document.documentElement.textContent))
      .toContain(`${title} | wing(land)`)
    await tab.close()
  }
})
