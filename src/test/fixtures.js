// Minimal WordPress REST API shaped data for tests.
export const makePost = (overrides = {}) => ({
  id: 1,
  date: '2026-10-08T10:00:00',
  slug: 'hello',
  title: { rendered: 'Hello world' },
  excerpt: { rendered: '<p>Short excerpt</p>' },
  content: { rendered: '<p>Full content</p>' },
  categories: [3],
  _embedded: {
    'wp:featuredmedia': [{ source_url: '/img/hello.svg', alt_text: 'Hello cover' }],
    'wp:term': [[{ id: 3, name: 'Technology' }]],
  },
  ...overrides,
})

export const jsonResponse = (data, ok = true, status = 200) => ({
  ok,
  status,
  json: async () => data,
})
