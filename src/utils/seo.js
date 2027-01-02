import { htmlToText as textOf } from './post'
import { BRAND } from '../brand'

// Builds the page metadata (title, description, social tags, JSON-LD) from a post or the home page.
export const SITE_NAME = BRAND
const HOME_TITLE = `${SITE_NAME}: watches and journal`
const HOME_DESCRIPTION = 'A demo watch brand: collection and journal from WordPress, shown by a React and Three.js front end.'

// Public address of the front end, used for canonical and absolute image links.
export const SITE_URL = (import.meta.env.VITE_SITE_URL || 'https://wp-font.vercel.app').replace(/\/$/, '')

const DEFAULT_IMAGE = `${SITE_URL}/og-default.png`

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

export function buildWatchesMeta() {
  const description = '3D watch models in Three.js. Names, prices and colors come from a WordPress custom post type.'
  const canonical = `${SITE_URL}/#/watches`
  return {
    title: `Collection | ${SITE_NAME}`,
    description,
    canonical,
    image: DEFAULT_IMAGE,
    type: 'website',
    jsonLd: { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'Collection', description, url: canonical },
  }
}

export function buildHowItWorksMeta() {
  const description = 'How the demo works: content in WordPress, the REST API, a React front end with Three.js, and CI checks.'
  const canonical = `${SITE_URL}/#/how-it-works`
  return {
    title: `How it works | ${SITE_NAME}`,
    description,
    canonical,
    image: DEFAULT_IMAGE,
    type: 'website',
    jsonLd: { '@context': 'https://schema.org', '@type': 'WebPage', name: 'How it works', description, url: canonical },
  }
}
