import { readFileSync } from 'node:fs'

const read = (name) => JSON.parse(readFileSync(new URL(`../../public/${name}`, import.meta.url), 'utf-8'))

export const posts = read('posts.json')
export const categories = read('categories.json')

const cors = { 'access-control-allow-origin': '*' }

// Simulates an unreachable WordPress: the app should fall back to the snapshot files.
export async function wordpressDown(page) {
  await page.route('http://wp.test/**', (route) => route.abort())
}

// Simulates a live WordPress that answers with the given posts.
export async function wordpressUp(page, livePosts = posts) {
  await page.route('http://wp.test/wp-json/wp/v2/**', async (route) => {
    const url = new URL(route.request().url())
    let body = livePosts
    if (url.pathname.endsWith('/categories')) body = categories
    const slug = url.searchParams.get('slug')
    if (slug) body = livePosts.filter((p) => p.slug === slug)
    await route.fulfill({ json: body, headers: cors })
  })
}
