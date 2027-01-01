import { describe, expect, it } from 'vitest'
import { pickLoadPlan } from './network'

describe('pickLoadPlan', () => {
  it('loads the full model when there is no lighter one', () => {
    expect(pickLoadPlan(false, { saveData: true, effectiveType: '2g' })).toBe('full')
  })

  it('loads the full model on a good connection or when the browser does not tell', () => {
    expect(pickLoadPlan(true, { effectiveType: '4g' })).toBe('full')
    expect(pickLoadPlan(true, undefined)).toBe('full')
  })

  it('starts light and upgrades on a slow connection', () => {
    for (const effectiveType of ['slow-2g', '2g', '3g']) {
      expect(pickLoadPlan(true, { effectiveType })).toBe('lite-then-full')
    }
  })

  it('stays light until asked when data saver is on', () => {
    expect(pickLoadPlan(true, { saveData: true, effectiveType: '4g' })).toBe('lite-only')
  })
})
