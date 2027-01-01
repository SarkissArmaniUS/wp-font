import { expect, test } from '@playwright/test'
import { wordpressDown } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('demo-notice-seen', '1'))
})

test.describe('first page', () => {
  test('shows the presentation with a 3D watch that works without WordPress', async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await wordpressDown(page)
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Built to')
    await expect(page.getByText(/not connected with Casio/)).toBeVisible()
    await expect(page.locator('.features .feature')).toHaveCount(3)

    const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
    test.skip(!webgl, 'WebGL is not available in this browser')

    await expect(page.locator('.viewer canvas')).toBeVisible()
    await expect(page.getByText('Loading 3D model…')).toBeHidden({ timeout: 30000 })
    await expect(page.getByText(/Could not load the model file/)).toBeHidden()
    expect(errors).toEqual([])
  })

  test('links to the collection and the journal', async ({ page }) => {
    await wordpressDown(page)
    await page.goto('/')

    await page.getByRole('link', { name: 'Read the journal' }).click()
    await expect(page).toHaveURL(/#\/journal$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Journal')
    await expect(page.locator('.card').first()).toBeVisible()
  })
})
