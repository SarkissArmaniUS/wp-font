import { expect, test } from '@playwright/test'
import { wordpressDown } from './helpers'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('demo-notice-seen', '1'))
})

test('loads a real 3D model file when the watch has one', async ({ page }) => {
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))

  await wordpressDown(page)
  await page.goto('/#/watches')

  const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
  test.skip(!webgl, 'WebGL is not available in this browser')

  await page.getByRole('button', { name: /Chronograph/ }).click()
  await expect(page.getByText(/3D model: Chronograph Watch by Eric Chadwick/)).toBeVisible()
  await expect(page.getByText('Loading 3D model…')).toBeHidden({ timeout: 30000 })
  await expect(page.getByText(/Could not load the model file/)).toBeHidden()
  expect(errors).toEqual([])
})
