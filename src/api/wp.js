// WordPress REST API access layer.
// Falls back to /posts.json and /categories.json when WP is unreachable.

import { WP_URL } from './config'

async function getJson(url) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`)
  return res.json()
}

async function fromWp(path) {
  if (!WP_URL) throw new Error('VITE_WP_URL is not set')
  return getJson(`${WP_URL}/wp-json/wp/v2/${path}`)
}

/** Returns { data, live }; live is true when data comes from WordPress. */
export async function fetchCategories() {
  try {
    const data = await fromWp('categories?per_page=100&hide_empty=true')
    return { data, live: true }
  } catch (e) {
    console.warn('WP unreachable, using categories.json', e)
    return { data: await getJson('/categories.json'), live: false }
  }
}

export async function fetchPosts({ categoryId = 0, search = '' } = {}) {
  const params = new URLSearchParams({ _embed: '1', per_page: '12' })
  if (categoryId) params.set('categories', String(categoryId))
  if (search) params.set('search', search)
  try {
    const data = await fromWp(`posts?${params}`)
    return { data, live: true }
  } catch (e) {
    console.warn('WP unreachable, using posts.json', e)
    const all = await getJson('/posts.json')
    const q = search.toLowerCase()
    const data = all.filter(
      (p) =>
        (!categoryId || p.categories.includes(categoryId)) &&
        (!q || (p.title.rendered + p.excerpt.rendered).toLowerCase().includes(q)),
    )
    return { data, live: false }
  }
}

export async function fetchPostBySlug(slug) {
  try {
    const data = await fromWp(`posts?_embed=1&slug=${encodeURIComponent(slug)}`)
    return { data: data[0] ?? null, live: true }
  } catch (e) {
    console.warn('WP unreachable, using posts.json', e)
    const all = await getJson('/posts.json')
    return { data: all.find((p) => p.slug === slug) ?? null, live: false }
  }
}

export async function fetchWatches() {
  try {
    const data = await fromWp('watches?per_page=12&orderby=date&order=desc')
    return { data, live: true }
  } catch (e) {
    console.warn('WP unreachable, using watches.json', e)
    return { data: await getJson('/watches.json'), live: false }
  }
}
