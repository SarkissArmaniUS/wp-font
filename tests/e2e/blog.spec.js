import { expect, test } from '@playwright/test'
import { posts, reactionsPlugin, reactionsPluginMissing, wordpressDown, wordpressUp } from './helpers'

const cards = (page) => page.locator('a.card')

// Skip the first-visit notice in these tests.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('demo-notice-seen', '1'))
})

test.describe('snapshot mode (WordPress unreachable)', () => {
  test.beforeEach(async ({ page }) => {
    await wordpressDown(page)
    await page.goto('/#/journal')
  })

  test('shows all posts and the snapshot badge', async ({ page }) => {
    await expect(cards(page)).toHaveCount(posts.length)
    await expect(page.getByText('snapshot')).toBeVisible()
  })

  test('filters posts by category', async ({ page }) => {
    await page.getByRole('button', { name: 'REST API' }).click()
    await expect(cards(page)).toHaveCount(3)
    await page.getByRole('button', { name: 'All' }).click()
    await expect(cards(page)).toHaveCount(posts.length)
  })

  test('searches posts and shows an empty state', async ({ page }) => {
    const search = page.getByRole('searchbox', { name: 'Search' })
    await search.fill('transients')
    await expect(cards(page)).toHaveCount(1)
    await search.fill('zzzz-no-match')
    await expect(page.getByText('Nothing found.')).toBeVisible()
  })

  test('opens a post and keeps it after a reload', async ({ page }) => {
    await cards(page).first().click()
    await expect(page).toHaveURL(/#\/post\//)
    // The post heading is inside the article, so this waits for the post page, not another heading.
    const text = await page.locator('article h1').textContent()

    await page.reload()
    await expect(page.locator('article h1')).toHaveText(text)

    await page.getByRole('link', { name: /Back to the journal/ }).click()
    await expect(cards(page)).toHaveCount(posts.length)
  })

  test('sets the page title and social tags for a post', async ({ page }) => {
    await expect(page).toHaveTitle('Kairos: watches and journal')
    await cards(page).first().click()
    // The post heading is inside the article, so this waits for the post page, not another heading.
    const heading = await page.locator('article h1').textContent()
    await expect(page).toHaveTitle(`${heading} | Kairos`)
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /#\/post\//)
  })

  test('direct link works even with an active filter in a fresh tab', async ({ page }) => {
    await page.goto('/#/post/react-hooks-data-fetching')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('hook')
  })

  test('shows a message for an unknown post', async ({ page }) => {
    await page.goto('/#/post/does-not-exist')
    await expect(page.getByText('Post not found.')).toBeVisible()
  })
})

test.describe('live mode (WordPress mocked)', () => {
  test('shows posts from the API with the live badge', async ({ page }) => {
    const live = posts.slice(0, 3)
    await wordpressUp(page, live)
    await page.goto('/#/journal')
    await expect(cards(page)).toHaveCount(3)
    await expect(page.getByText('live WP API')).toBeVisible()
  })
})

test.describe('reactions', () => {
  const postUrl = '/#/post/react-hooks-data-fetching'

  test('are explained but not clickable in snapshot mode', async ({ page }) => {
    await wordpressDown(page)
    await page.goto(postUrl)
    await expect(page.getByText(/need a live WordPress/)).toBeVisible()
    await expect(page.getByRole('button', { name: /Like/ })).toHaveCount(0)
  })

  test('can be added, changed and removed with the plugin', async ({ page }) => {
    await wordpressUp(page)
    await reactionsPlugin(page)
    await page.goto(postUrl)

    const like = page.getByRole('button', { name: /Like/ })
    const love = page.getByRole('button', { name: /Love/ })

    await expect(page.getByText('Be the first to react')).toBeVisible()

    await like.click()
    await expect(like).toHaveAttribute('aria-pressed', 'true')
    await expect(like).toContainText('1')
    await expect(page.getByText('1 reaction', { exact: true })).toBeVisible()

    await love.click()
    await expect(love).toHaveAttribute('aria-pressed', 'true')
    await expect(like).toContainText('0')
    await expect(page.getByText('1 reaction', { exact: true })).toBeVisible()

    await love.click()
    await expect(love).toHaveAttribute('aria-pressed', 'false')
    await expect(love).toContainText('0')
    await expect(page.getByText('Be the first to react')).toBeVisible()
  })

  test('animate in and end fully visible and clean', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await wordpressUp(page)
    await reactionsPlugin(page)
    await page.goto(postUrl)

    const like = page.getByRole('button', { name: /Like/ })
    await expect(like).toHaveCSS('opacity', '1')
    // GSAP removes its inline styles when the animation ends.
    await expect(like).not.toHaveAttribute('style', /.+/)

    await like.click()
    await expect(like).toHaveAttribute('aria-pressed', 'true')
    await expect(like).not.toHaveAttribute('style', /.+/)
    await expect(like.locator('strong')).not.toHaveAttribute('style', /.+/)
  })

  test('skip the animation when reduced motion is requested', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await wordpressUp(page)
    await reactionsPlugin(page)
    await page.goto(postUrl)

    const like = page.getByRole('button', { name: /Like/ })
    await expect(like).toBeVisible()
    await expect(like).not.toHaveAttribute('style', /.+/)
    await like.click()
    await expect(like).toHaveAttribute('aria-pressed', 'true')
  })

  test('are hidden when WordPress has no plugin', async ({ page }) => {
    await wordpressUp(page)
    await reactionsPluginMissing(page)
    await page.goto(postUrl)

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Reactions' })).toHaveCount(0)
    await expect(page.getByText(/need a live WordPress/)).toHaveCount(0)
  })
})
