import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const revert = vi.fn()
const fromTo = vi.fn()
vi.mock('gsap', () => ({
  gsap: {
    fromTo: (...args) => fromTo(...args),
    set: vi.fn(),
    context: (fn) => {
      fn()
      return { revert }
    },
  },
}))

const { bumpNumber, popElement, staggerIn } = await import('./motion')

const setPreference = (noPreference) => {
  window.matchMedia = vi.fn().mockReturnValue({ matches: noPreference })
}

beforeEach(() => {
  fromTo.mockClear()
  revert.mockClear()
})

afterEach(() => {
  delete window.matchMedia
})

describe('motion helpers', () => {
  it('animate when the visitor has no motion preference', () => {
    setPreference(true)
    const el = document.createElement('button')
    popElement(el)
    bumpNumber(el)
    staggerIn([el])
    expect(fromTo).toHaveBeenCalledTimes(3)
    expect(fromTo.mock.calls[0][0]).toBe(el)
    // The pop clears its inline styles after the last step.
    fromTo.mock.calls[0][2].onComplete()
  })

  it('do nothing when reduced motion is requested', () => {
    setPreference(false)
    const el = document.createElement('button')
    popElement(el)
    bumpNumber(el)
    staggerIn([el])()
    expect(fromTo).not.toHaveBeenCalled()
    expect(revert).not.toHaveBeenCalled()
  })

  it('do nothing when matchMedia is not available or there is no element', () => {
    popElement(document.createElement('button'))
    popElement(null)
    expect(fromTo).not.toHaveBeenCalled()
  })

  it('reverts the stagger styles on cleanup', () => {
    setPreference(true)
    staggerIn([document.createElement('button')])()
    expect(revert).toHaveBeenCalledTimes(1)
  })
})
