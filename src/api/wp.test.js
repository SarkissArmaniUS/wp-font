import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, makePost } from '../test/fixtures'

const fetchMock = vi.fn()

// The module reads VITE_WP_URL at import time, so import it fresh per test.
async function loadApi(url = 'http://wp.test') {
  vi.resetModules()
  vi.stubEnv('VITE_WP_URL', url)
  return import('./wp')
}

const snapshotPosts = [
  makePost({ id: 1, slug: 'one', title: { rendered: 'Borscht recipe' }, categories: [6] }),
  makePost({ id: 2, slug: 'two', title: { rendered: 'Design tokens' }, categories: [4] }),
]

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.spyOn(console, 'warn').mockImplementation(() => {})
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('fetchPosts', () => {
  it('requests WordPress with embed, category and search params', async () => {
    fetchMock.mockResolvedValue(jsonResponse([makePost()]))
    const { fetchPosts } = await loadApi()

    const result = await fetchPosts({ categoryId: 4, search: 'tokens' })

    const url = new URL(fetchMock.mock.calls[0][0])
    expect(url.origin + url.pathname).toBe('http://wp.test/wp-json/wp/v2/posts')
    expect(url.searchParams.get('_embed')).toBe('1')
    expect(url.searchParams.get('categories')).toBe('4')
    expect(url.searchParams.get('search')).toBe('tokens')
    expect(result.live).toBe(true)
  })

  it('falls back to posts.json and filters locally when WordPress fails', async () => {
    fetchMock.mockImplementation(async (url) =>
      url === '/posts.json' ? jsonResponse(snapshotPosts) : jsonResponse({}, false, 500),
    )
    const { fetchPosts } = await loadApi()

    const byCategory = await fetchPosts({ categoryId: 4 })
    expect(byCategory.live).toBe(false)
    expect(byCategory.data.map((p) => p.slug)).toEqual(['two'])

    const bySearch = await fetchPosts({ search: 'BORSCHT' })
    expect(bySearch.data.map((p) => p.slug)).toEqual(['one'])
  })

  it('uses the snapshot when no WordPress URL is configured', async () => {
    fetchMock.mockResolvedValue(jsonResponse(snapshotPosts))
    const { fetchPosts } = await loadApi('')

    const result = await fetchPosts()
    expect(result.live).toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith('/posts.json')
  })
})

describe('fetchPostBySlug', () => {
  it('returns the first post from WordPress', async () => {
    fetchMock.mockResolvedValue(jsonResponse([makePost({ slug: 'hello' })]))
    const { fetchPostBySlug } = await loadApi()

    const result = await fetchPostBySlug('hello')
    expect(fetchMock.mock.calls[0][0]).toContain('slug=hello')
    expect(result.data.slug).toBe('hello')
    expect(result.live).toBe(true)
  })

  it('returns null when WordPress has no such post', async () => {
    fetchMock.mockResolvedValue(jsonResponse([]))
    const { fetchPostBySlug } = await loadApi()
    expect((await fetchPostBySlug('missing')).data).toBeNull()
  })

  it('falls back to the snapshot lookup when WordPress is down', async () => {
    fetchMock.mockImplementation(async (url) =>
      url === '/posts.json' ? jsonResponse(snapshotPosts) : jsonResponse({}, false, 500),
    )
    const { fetchPostBySlug } = await loadApi()

    const found = await fetchPostBySlug('two')
    expect(found.live).toBe(false)
    expect(found.data.id).toBe(2)
    expect((await fetchPostBySlug('nope')).data).toBeNull()
  })
})

describe('fetchCategories', () => {
  it('falls back to categories.json on failure', async () => {
    fetchMock.mockImplementation(async (url) =>
      url === '/categories.json' ? jsonResponse([{ id: 3, name: 'Technology' }]) : jsonResponse({}, false, 404),
    )
    const { fetchCategories } = await loadApi()

    const result = await fetchCategories()
    expect(result.live).toBe(false)
    expect(result.data[0].name).toBe('Technology')
  })
})

describe('fetchWatches', () => {
  it('reads the Watch post type from WordPress', async () => {
    fetchMock.mockResolvedValue(jsonResponse([{ id: 1 }]))
    const { fetchWatches } = await loadApi()

    const result = await fetchWatches()

    expect(new URL(fetchMock.mock.calls[0][0]).pathname).toBe('/wp-json/wp/v2/watches')
    expect(result).toEqual({ data: [{ id: 1 }], live: true })
  })

  it('falls back to watches.json when WordPress is unreachable', async () => {
    fetchMock.mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce(jsonResponse([{ id: 9001 }]))
    const { fetchWatches } = await loadApi()

    const result = await fetchWatches()

    expect(fetchMock.mock.calls[1][0]).toBe('/watches.json')
    expect(result).toEqual({ data: [{ id: 9001 }], live: false })
  })
})

