import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook, waitFor } from '@testing-library/react'
import { useReactions } from './useReactions'
import * as api from '../api/reactions'

vi.mock('../api/reactions')

const initial = { post_id: 5, counts: { like: 2, love: 0, insight: 1 }, mine: null }

beforeEach(() => {
  vi.resetAllMocks()
  api.fetchReactions.mockResolvedValue(initial)
})

describe('useReactions', () => {
  it('stays idle without a post and reports snapshot mode without calling the API', () => {
    expect(renderHook(() => useReactions(undefined, true)).result.current.status).toBe('idle')
    expect(renderHook(() => useReactions(5, false)).result.current.status).toBe('snapshot')
    expect(api.fetchReactions).not.toHaveBeenCalled()
  })

  it('loads counters in live mode', async () => {
    const { result } = renderHook(() => useReactions(5, true))
    expect(result.current.status).toBe('loading')
    await waitFor(() => expect(result.current.status).toBe('ready'))
    expect(result.current.counts).toEqual(initial.counts)
    expect(result.current.mine).toBeNull()
  })

  it('becomes unavailable when the plugin does not answer', async () => {
    api.fetchReactions.mockRejectedValue(Object.assign(new Error('x'), { status: 404 }))
    const { result } = renderHook(() => useReactions(5, true))
    await waitFor(() => expect(result.current.status).toBe('unavailable'))
  })

  it('updates the UI at once, then takes the server counters', async () => {
    let finish
    api.addReaction.mockReturnValue(new Promise((resolve) => (finish = resolve)))
    const { result } = renderHook(() => useReactions(5, true))
    await waitFor(() => expect(result.current.status).toBe('ready'))

    act(() => {
      result.current.toggle('like')
    })
    expect(result.current.counts.like).toBe(3)
    expect(result.current.mine).toBe('like')
    expect(result.current.pending).toBe(true)

    await act(async () => finish({ post_id: 5, counts: { like: 4, love: 0, insight: 1 }, mine: 'like' }))
    expect(result.current.counts.like).toBe(4)
    expect(result.current.pending).toBe(false)
  })

  it('moves a reaction from one type to another', async () => {
    api.fetchReactions.mockResolvedValue({ ...initial, mine: 'like' })
    api.addReaction.mockResolvedValue({ post_id: 5, counts: { like: 1, love: 1, insight: 1 }, mine: 'love' })
    const { result } = renderHook(() => useReactions(5, true))
    await waitFor(() => expect(result.current.status).toBe('ready'))

    await act(async () => {
      await result.current.toggle('love')
    })
    expect(api.addReaction).toHaveBeenCalledWith(5, 'love')
    expect(result.current.counts).toEqual({ like: 1, love: 1, insight: 1 })
    expect(result.current.mine).toBe('love')
  })

  it('removes the reaction when the same one is clicked again', async () => {
    api.fetchReactions.mockResolvedValue({ ...initial, mine: 'like' })
    api.removeReaction.mockResolvedValue({ ...initial, counts: { like: 1, love: 0, insight: 1 }, mine: null })
    const { result } = renderHook(() => useReactions(5, true))
    await waitFor(() => expect(result.current.status).toBe('ready'))

    await act(async () => {
      await result.current.toggle('like')
    })
    expect(api.removeReaction).toHaveBeenCalledWith(5)
    expect(result.current.mine).toBeNull()
    expect(result.current.counts.like).toBe(1)
  })

  it('rolls back and shows a message when the server rejects the change', async () => {
    api.addReaction.mockRejectedValue(Object.assign(new Error('x'), { status: 429 }))
    const { result } = renderHook(() => useReactions(5, true))
    await waitFor(() => expect(result.current.status).toBe('ready'))

    await act(async () => {
      await result.current.toggle('like')
    })
    expect(result.current.counts).toEqual(initial.counts)
    expect(result.current.mine).toBeNull()
    expect(result.current.error).toMatch(/Too many requests/)
    expect(result.current.pending).toBe(false)
  })
})
