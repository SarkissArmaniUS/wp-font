import { expect, test } from '@playwright/test'
import { posts, wordpressDown, wordpressUp } from './helpers'

// Skip the first-visit notice in these tests.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('demo-notice-seen', '1'))
})

const nav = (page) => page.getByRole('navigation', { name: 'Main' })
const watchHeading = (page, name) => page.getByRole('heading', { level: 2, name })

test.describe('watches page', () => {
  test('shows an animated 3D viewer and switches between the snapshot watches', async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))

    await wordpressDown(page)
    await page.goto('/#/watches')

    await expect(page).toHaveTitle('Collection | Kairos')
    await expect(page.getByRole('heading', { level: 1, name: 'Collection' })).toBeVisible()
    await expect(watchHeading(page, 'Chronograph')).toBeVisible()
    await expect(page.getByText('snapshot')).toBeVisible()

    // Without WebGL the page shows a message instead of the canvas, which is a separate case.
    const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
    test.skip(!webgl, 'WebGL is not available in this browser')

    const canvas = page.locator('.viewer canvas')
    await expect(canvas).toBeVisible()
    // The newest watch is a real model file, so wait for it before comparing pictures.
    await expect(page.getByText('Loading 3D model…')).toBeHidden({ timeout: 30000 })
    expect((await canvas.boundingBox()).height).toBeGreaterThan(200)

    // The hands and the slow sway move, so two shots of a working canvas differ.
    const first = await canvas.screenshot()
    await page.waitForTimeout(700)
    expect((await canvas.screenshot()).equals(first)).toBe(false)

    await page.getByRole('button', { name: /Midnight Black/ }).click()
    await expect(watchHeading(page, 'Midnight Black')).toBeVisible()
    await expect(page.locator('.watches__price')).toHaveText('$329')
    await expect(page.getByRole('button', { name: /Midnight Black/ })).toHaveAttribute('aria-pressed', 'true')

    expect(errors).toEqual([])
  })

  test('uses the watches from WordPress when it is live', async ({ page }) => {
    await wordpressUp(page, posts, [
      {
        id: 1,
        title: { rendered: 'Test Watch' },
        excerpt: { rendered: '<p>From WordPress.</p>' },
        meta: { wppr_price: 100, wppr_case_color: '#ff0000', wppr_dial_color: '#00ff00', wppr_strap_color: '#0000ff' },
      },
    ])
    await page.goto('/#/watches')

    await expect(watchHeading(page, 'Test Watch')).toBeVisible()
    await expect(page.locator('.watches__price')).toHaveText('$100')
    await expect(page.getByText('From WordPress.', { exact: true })).toBeVisible()
    await expect(page.getByText('live WP API')).toBeVisible()
  })

  test('is reachable from the header links', async ({ page }) => {
    await wordpressDown(page)
    await page.goto('/')

    await nav(page).getByRole('link', { name: 'Collection' }).click()
    await expect(page).toHaveURL(/#\/watches$/)
    await expect(nav(page).getByRole('link', { name: 'Collection' })).toHaveAttribute('aria-current', 'page')

    await nav(page).getByRole('link', { name: 'Journal' }).click()
    await expect(page).toHaveURL(/#\/journal$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Journal')
    await expect(nav(page).getByRole('link', { name: 'Journal' })).toHaveAttribute('aria-current', 'page')

    await page.getByRole('link', { name: 'Kairos, home' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Built to')
    await expect(page).toHaveTitle('Kairos: watches and journal')
  })
})
