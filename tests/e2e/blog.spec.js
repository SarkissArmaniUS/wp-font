import { expect, test } from '@playwright/test'
import { posts, wordpressDown, wordpressUp } from './helpers'

const cards = (page) => page.locator('a.card')

// Skip the first-visit notice in these tests.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('demo-notice-seen', '1'))
})

test.describe('snapshot mode (WordPress unreachable)', () => {
  test.beforeEach(async ({ page }) => {
    await wordpressDown(page)
    await page.goto('/')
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
    const title = page.getByRole('heading', { level: 1 })
    await expect(page).toHaveURL(/#\/post\//)
    const text = await title.textContent()

    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(text)

    await page.getByRole('link', { name: /All articles/ }).click()
    await expect(cards(page)).toHaveCount(posts.length)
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
    await page.goto('/')
    await expect(cards(page)).toHaveCount(3)
    await expect(page.getByText('live WP API')).toBeVisible()
  })
})
