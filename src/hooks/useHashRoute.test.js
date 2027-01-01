import { afterEach, describe, expect, it } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useHashRoute } from './useHashRoute'

afterEach(() => {
  window.location.hash = ''
})

describe('useHashRoute', () => {
  it('reads the home, post, watches and journal routes', () => {
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'home', slug: null })

    window.location.hash = '#/post/hello%20world'
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'post', slug: 'hello world' })

    window.location.hash = '#/watches'
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'watches', slug: null })

    window.location.hash = '#/journal'
    expect(renderHook(() => useHashRoute()).result.current).toEqual({ name: 'journal', slug: null })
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
