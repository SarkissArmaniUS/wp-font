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

// Chromium exposes navigator.connection, so the tests fake it before the page starts.
const fakeConnection = (page, connection) =>
  page.addInitScript((value) => Object.defineProperty(navigator, 'connection', { value, configurable: true }), connection)

test.describe('connection quality', () => {
  test('starts with light textures on a slow connection and then upgrades', async ({ page }) => {
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    await fakeConnection(page, { effectiveType: '3g', saveData: false })
    await wordpressDown(page)
    await page.goto('/#/watches')

    const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
    test.skip(!webgl, 'WebGL is not available in this browser')

    const requested = []
    page.on('request', (request) => request.url().includes('/models/') && requested.push(request.url()))
    await page.getByRole('button', { name: /Chronograph/ }).click()

    await expect(page.getByText(/lighter textures for now/)).toBeVisible({ timeout: 30000 })
    await expect(page.getByText(/lighter textures for now/)).toBeHidden({ timeout: 30000 })
    expect(requested.some((url) => url.endsWith('chronograph-lite.glb'))).toBe(true)
    expect(requested.some((url) => url.endsWith('/chronograph.glb'))).toBe(true)
    expect(errors).toEqual([])
  })

  test('waits for a click to load the full model when data saver is on', async ({ page }) => {
    await fakeConnection(page, { effectiveType: '4g', saveData: true })
    await wordpressDown(page)
    await page.goto('/#/watches')

    const webgl = await page.evaluate(() => !!document.createElement('canvas').getContext('webgl2'))
    test.skip(!webgl, 'WebGL is not available in this browser')

    const full = []
    page.on('request', (request) => request.url().endsWith('/chronograph.glb') && full.push(request.url()))
    await page.getByRole('button', { name: /Chronograph/ }).click()

    const button = page.getByRole('button', { name: 'Load full quality' })
    await expect(button).toBeVisible({ timeout: 30000 })
    expect(full).toHaveLength(0)

    await button.click()
    await expect(button).toBeHidden({ timeout: 30000 })
    expect(full).toHaveLength(1)
  })
})
