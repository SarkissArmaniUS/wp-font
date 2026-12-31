// Builds the page metadata (title, description, social tags, JSON-LD) from a post or the home page.
export const SITE_NAME = 'Blog.headless'
const HOME_TITLE = `${SITE_NAME}: headless WordPress + React`
const HOME_DESCRIPTION = 'Headless WordPress + React: posts, categories and images via the REST API.'

// Public address of the front end, used for canonical and absolute image links.
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://wp-font.vercel.app').replace(/\/$/, '')

const DEFAULT_IMAGE = `${SITE_URL}/og-default.png`

const textOf = (html) => {
  const doc = new DOMParser().parseFromString(html ?? '', 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

// Search engines show about 160 characters, so longer text is cut at a word boundary.
export const truncate = (text, max = 160) => {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ') > 0 ? cut.lastIndexOf(' ') : cut.length)}…`
}

const absolute = (src) => {
  try {
    return new URL(src, `${SITE_URL}/`).href
  } catch {
    return DEFAULT_IMAGE
  }
}

export function buildMeta(post) {
  if (!post) {
    return {
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      canonical: `${SITE_URL}/`,
      image: DEFAULT_IMAGE,
      type: 'website',
      jsonLd: { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/` },
    }
  }

  const heading = textOf(post.title?.rendered)
  const description = truncate(textOf(post.excerpt?.rendered) || textOf(post.content?.rendered)) || HOME_DESCRIPTION
  const cover = post._embedded?.['wp:featuredmedia']?.[0]?.source_url
  const image = cover ? absolute(cover) : DEFAULT_IMAGE
  // The app uses hash routes, so the post address keeps the hash.
  const canonical = `${SITE_URL}/#/post/${post.slug}`

  return {
    title: `${heading} | ${SITE_NAME}`,
    description,
    canonical,
    image,
    type: 'article',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: heading,
      description,
      image,
      datePublished: post.date,
      ...(post.modified && { dateModified: post.modified }),
      mainEntityOfPage: canonical,
    },
  }
}
