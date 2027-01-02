import { afterEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useHashRoute } from './useHashRoute'

afterEach(() => {
  window.location.hash = ''
})

describe('useHashRoute', () => {
  it('reads the home, post, watches, journal and how-it-works routes', () => {
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'home', slug: null })

    window.location.hash = '#/post/hello%20world'
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'post', slug: 'hello world' })

    window.location.hash = '#/watches'
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'watches', slug: null })

    window.location.hash = '#/journal'
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'journal', slug: null })

    window.location.hash = '#/how-it-works'
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'how', slug: null })
  })

  it('follows hash changes', () => {
    const { result } = renderHook(() => useHashRoute())
    act(() => {
      window.location.hash = '#/watches'
      window.dispatchEvent(new HashChangeEvent('hashchange'))
    })
    expect(result.current.name).toBe('watches')
  })
})
