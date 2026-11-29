import { expect, test } from '@playwright/test'

const ALBUM = '駒場祭2026'
const OPEN_ALBUM = `Open ${ALBUM} album, 2 photos`

test('Galleryのタグ絞り込みとアルバム閲覧', async ({ page }) => {
  await page.goto('/gallery')
  await page.waitForFunction(() => '__vue_app__' in document.getElementById('__nuxt')!)
  const cards = page.locator('.album-card')
  await expect(cards).toHaveCount(1)
  await page.getByRole('button', { name: 'Real', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Real', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect(cards).toHaveCount(1)
  await page.getByRole('button', { name: 'All', exact: true }).click()
  await expect(cards).toHaveCount(1)

  const trigger = page.getByRole('button', { name: OPEN_ALBUM })
  await trigger.click()
  await expect(page).toHaveURL(/\/gallery\/komabasai-2026$/)
  const dialog = page.getByRole('dialog', { name: `${ALBUM} album` })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('heading', { name: ALBUM })).toBeVisible()
  await expect(dialog).toHaveAccessibleDescription(
    '東京大学 駒場祭でのVRカフェ企画『虚空のティータイム』にてキャストをやりました！',
  )
  const count = dialog.locator('.viewer-count')
  await expect(count).toHaveText('1 / 2')
  await expect(dialog.getByRole('button', { name: 'Previous photo' })).toBeDisabled()
  await page.keyboard.press('ArrowRight')
  await expect(count).toHaveText('2 / 2')
  await expect(dialog.getByRole('button', { name: 'Next photo' })).toBeDisabled()
  await dialog.getByRole('button', { name: 'Previous photo' }).click()
  await expect(count).toHaveText('1 / 2')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('ArrowLeft')
  await expect(count).toHaveText('1 / 2')
  await page.keyboard.press('Escape')
  await expect(dialog).not.toBeVisible()
  await expect(page).toHaveURL(/\/gallery$/)
  await expect(trigger).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  )
})

test('Galleryでは一覧の代表写真だけを読み込み、開いた写真だけを表示する', async ({
  page,
  request,
}) => {
  await page.goto('/gallery')
  await expect(page.locator('.album-cover img')).toHaveCount(1)
  await expect(page.locator('.viewer img')).toHaveCount(0)
  const album = page.getByRole('button', { name: OPEN_ALBUM })
  const coverSrc = await album.locator('img').getAttribute('src')
  expect(coverSrc).toBe('/_ipx/f_webp/images/gallery/komabasai-2026-1-cover.webp')
  expect((await request.get(coverSrc!)).headers()['content-type']).toContain('image/webp')
  await album.click()
  const viewerImage = page.locator('.viewer img')
  await expect(viewerImage).toHaveCount(1)
  await expect(viewerImage).toHaveAttribute(
    'src',
    '/_ipx/f_webp/images/gallery/komabasai-2026-1.webp',
  )
  await expect
    .poll(() => viewerImage.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0)
})

test('アルバムの共有URLから写真を閲覧できる', async ({ page }) => {
  await page.goto('/gallery/komabasai-2026')
  await expect(page).toHaveURL(/\/gallery\/komabasai-2026$/)
  const dialog = page.getByRole('dialog', { name: `${ALBUM} album` })
  await expect(dialog).toBeVisible()
  await expect(page.locator('.album-card')).toHaveCount(1)
  await expect(dialog.locator('.viewer-count')).toHaveText('1 / 2')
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
  await dialog.getByRole('button', { name: 'Copy link' }).click()
  await expect(dialog.getByRole('status')).toHaveText('Link copied.')
  expect(await page.evaluate(() => document.documentElement.dataset.copiedUrl)).toBe(
    new URL('/gallery/komabasai-2026', page.url()).href,
  )
  await page.reload()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/\/gallery$/)
  await expect(dialog).not.toBeVisible()
})

test('タグを選んだ状態でアルバムを開閉しても絞り込みが残る', async ({ page }) => {
  await page.goto('/gallery')
  await page.waitForFunction(() => '__vue_app__' in document.getElementById('__nuxt')!)
  await page.getByRole('button', { name: 'Real', exact: true }).click()
  await page.getByRole('button', { name: OPEN_ALBUM }).click()
  await expect(page).toHaveURL(/\/gallery\/komabasai-2026\?tag=Real$/)
  await expect(page.getByRole('dialog', { name: `${ALBUM} album` })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/\/gallery\?tag=Real$/)
  await expect(page.locator('.album-card')).toHaveCount(1)
  await expect(page.getByRole('button', { name: 'Real', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('ブラウザの戻る操作でモーダルを閉じられる', async ({ page }) => {
  await page.goto('/gallery')
  await page.waitForFunction(() => '__vue_app__' in document.getElementById('__nuxt')!)
  await page.getByRole('button', { name: OPEN_ALBUM }).click()
  await expect(page.getByRole('dialog', { name: `${ALBUM} album` })).toBeVisible()
  await page.goBack()
  await expect(page).toHaveURL(/\/gallery$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => document.body.style.overflow)).toBe('')
})

test('アルバムごとの共有画像がSSRで配信される', async ({ request }) => {
  for (const id of ['komabasai-2026']) {
    const response = await request.get(`/gallery/${id}`)
    expect(response.ok()).toBe(true)
    const html = await response.text()
    expect(html).toContain(
      'property="og:description" content="東京大学 駒場祭でのVRカフェ企画『虚空のティータイム』にてキャストをやりました！"',
    )
    expect(html).toContain(`property="og:url" content="https://wing.sz7.jp/gallery/${id}"`)
    expect(html).toContain(
      `property="og:image" content="https://wing.sz7.jp/images/gallery/${id}-social.jpg"`,
    )
    expect((await request.get(`/images/gallery/${id}-social.jpg`)).ok()).toBe(true)
  }
  expect((await request.get('/gallery/unknown-album')).status()).toBe(404)
})
