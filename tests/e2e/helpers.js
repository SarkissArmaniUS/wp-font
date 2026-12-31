import { readFileSync } from 'node:fs'

const read = (name) => JSON.parse(readFileSync(new URL(`../../public/${name}`, import.meta.url), 'utf-8'))

export const posts = read('posts.json')
export const categories = read('categories.json')
export const watches = read('watches.json')

const cors = { 'access-control-allow-origin': '*' }

// Simulates an unreachable WordPress: the app should fall back to the snapshot files.
export async function wordpressDown(page) {
  await page.route('http://wp.test/**', (route) => route.abort())
}

// Simulates a live WordPress that answers with the given posts.
export async function wordpressUp(page, livePosts = posts, liveWatches = watches) {
  await page.route('http://wp.test/wp-json/wp/v2/**', async (route) => {
    const url = new URL(route.request().url())
    let body = livePosts
    if (url.pathname.endsWith('/categories')) body = categories
    if (url.pathname.endsWith('/watches')) body = liveWatches
    const slug = url.searchParams.get('slug')
    if (slug) body = livePosts.filter((p) => p.slug === slug)
    await route.fulfill({ json: body, headers: cors })
  })
}

// Simulates the reactions plugin with in-memory state for one visitor.
export async function reactionsPlugin(page) {
  const counts = { like: 0, love: 0, insight: 0 }
  let mine = null
  const headers = {
    ...cors,
    'access-control-allow-methods': 'GET, POST, DELETE, OPTIONS',
    'access-control-allow-headers': 'content-type',
  }

  await page.route('http://wp.test/wp-json/wpfront/v1/reactions/*', async (route) => {
    const request = route.request()
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers })
    if (request.method() === 'POST') {
      if (mine) counts[mine] -= 1
      mine = request.postDataJSON().reaction
      counts[mine] += 1
    }
    if (request.method() === 'DELETE') {
      if (mine) counts[mine] -= 1
      mine = null
    }
    await route.fulfill({ json: { post_id: 1, counts: { ...counts }, mine }, headers })
  })
}

// Simulates a live WordPress without the plugin: the route does not exist.
export async function reactionsPluginMissing(page) {
  await page.route('http://wp.test/wp-json/wpfront/**', (route) =>
    route.fulfill({ status: 404, json: { code: 'rest_no_route' }, headers: cors }),
  )
}
