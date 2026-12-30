import { expect, test } from '@playwright/test'
import { wordpressDown } from './helpers'

test('first visit shows the demo notice once and it can be reopened', async ({ page }) => {
  await wordpressDown(page)
  await page.goto('/')
  const dialog = page.getByRole('dialog', { name: 'About this demo' })
  await expect(dialog).toBeVisible()

  await page.getByRole('button', { name: 'Got it' }).click()
  await expect(dialog).toBeHidden()

  await page.reload()
  await expect(dialog).toBeHidden()

  await page.getByRole('button', { name: 'About this demo' }).click()
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
})
