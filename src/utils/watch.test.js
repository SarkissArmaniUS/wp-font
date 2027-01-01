import { describe, expect, it } from 'vitest'
import { DEFAULT_COLORS, contrastColor, formatPrice, handAngles, normalizeWatch } from './watch'

const raw = (overrides = {}) => ({
  id: 7,
  title: { rendered: 'Gold &amp; Blue' },
  excerpt: { rendered: '<p>Short text</p>' },
  content: { rendered: '<p>Long text</p>' },
  meta: { wppr_price: '459.5', wppr_case_color: '#c9a24a', wppr_dial_color: '#14264a', wppr_strap_color: '#1f3a5f' },
  ...overrides,
})

describe('normalizeWatch', () => {
  it('maps a WordPress Watch post to the page shape', () => {
    expect(normalizeWatch(raw())).toEqual({
      id: 7,
      name: 'Gold & Blue',
      description: 'Short text',
      price: 459.5,
      modelUrl: '',
      liteUrl: '',
      credit: '',
      colors: { case: '#c9a24a', dial: '#14264a', strap: '#1f3a5f' },
    })
  })

  it('accepts a model file on the same site or a full address and rejects anything else', () => {
    const withModel = (url) => normalizeWatch(raw({ meta: { wppr_model_url: url, wppr_model_credit: '  Author, CC BY  ' } }))
    expect(withModel('/models/a.glb').modelUrl).toBe('/models/a.glb')
    expect(withModel('https://cdn.example.com/a.glb').modelUrl).toBe('https://cdn.example.com/a.glb')
    expect(withModel('//evil.example.com/a.glb').modelUrl).toBe('')
    expect(withModel('javascript:alert(1)').modelUrl).toBe('')
    expect(withModel('a.glb').modelUrl).toBe('')
    expect(withModel('/models/a.glb').credit).toBe('Author, CC BY')
    expect(normalizeWatch(raw({ meta: { wppr_model_lite_url: '/models/a-lite.glb' } })).liteUrl).toBe('/models/a-lite.glb')
    expect(normalizeWatch(raw({ meta: { wppr_model_lite_url: 'javascript:x' } })).liteUrl).toBe('')
  })

  it('falls back to defaults for missing or invalid values', () => {
    const watch = normalizeWatch(raw({ meta: { wppr_price: 'abc', wppr_case_color: 'red', wppr_dial_color: '' } }))
    expect(watch.price).toBe(0)
    expect(watch.colors).toEqual(DEFAULT_COLORS)
    expect(normalizeWatch({ id: 1 }).name).toBe('Watch')
  })

  it('uses the content when there is no excerpt', () => {
    expect(normalizeWatch(raw({ excerpt: { rendered: '' } })).description).toBe('Long text')
  })
})

describe('formatPrice', () => {
  it('formats whole and fractional prices and handles a missing price', () => {
    expect(formatPrice(249)).toBe('$249')
    expect(formatPrice(459.5)).toBe('$459.50')
    expect(formatPrice(0)).toBe('Price on request')
  })
})

describe('contrastColor', () => {
  it('returns light ink on dark colors and dark ink on light colors', () => {
    expect(contrastColor('#0f1218')).toBe('#f2eee3')
    expect(contrastColor('#f4f1ea')).toBe('#1b1f2a')
    expect(contrastColor('#000')).toBe('#f2eee3')
    expect(contrastColor('#fff')).toBe('#1b1f2a')
  })
})

describe('handAngles', () => {
  const full = Math.PI * 2

  it('puts the hands at 3:00:00', () => {
    const a = handAngles(new Date(2026, 0, 1, 3, 0, 0))
    expect(a.hour).toBeCloseTo(full / 4)
    expect(a.minute).toBeCloseTo(0)
    expect(a.second).toBeCloseTo(0)
  })

  it('moves the hour hand between the numbers and uses 12-hour time', () => {
    const a = handAngles(new Date(2026, 0, 1, 15, 30, 0))
    expect(a.hour).toBeCloseTo((3.5 / 12) * full)
    expect(a.minute).toBeCloseTo(full / 2)
  })

  it('sweeps the second hand, or ticks it when smoothing is off', () => {
    const date = new Date(2026, 0, 1, 12, 0, 30, 500)
    expect(handAngles(date).second).toBeCloseTo((30.5 / 60) * full)
    expect(handAngles(date, { smooth: false }).second).toBeCloseTo((30 / 60) * full)
  })
})
