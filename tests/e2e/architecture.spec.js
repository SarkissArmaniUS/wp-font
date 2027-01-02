import { expect, test } from '@playwright/test'
import { wordpressDown } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('demo-notice-seen', '1'))
})

test.describe('how it works page', () => {
  test('shows the diagram and steps without WordPress', async ({ page }) => {
    await wordpressDown(page)
    await page.goto('/#/how-it-works')

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('How it works')
    await expect(page.getByRole('img', { name: /Diagram: WordPress with the plugin sends content/ })).toBeVisible()
    await expect(page.locator('.arch__steps-list li')).toHaveCount(6)
    await expect(page).toHaveTitle('How it works | Kairos')
  })

  test('opens from the header and from the first page', async ({ page }) => {
    await wordpressDown(page)
    await page.goto('/')

    await page.getByRole('link', { name: 'See how it works' }).click()
    await expect(page).toHaveURL(/#\/how-it-works$/)

    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Collection' }).click()
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'How it works' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('How it works')
  })
})
