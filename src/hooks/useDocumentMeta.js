import { useEffect } from 'react'
import { SITE_NAME } from '../utils/seo'

// Creates the tag on first use, then only updates it, so tags never pile up.
function upsert(selector, create, set) {
  let el = document.head.querySelector(selector)
  if (!el) {
    el = create()
    document.head.appendChild(el)
  }
  set(el)
}

function setMeta(attr, key, content) {
  upsert(
    `meta[${attr}="${key}"]`,
    () => document.createElement('meta'),
    (el) => {
      el.setAttribute(attr, key)
      el.setAttribute('content', content)
    },
  )
}

// Keeps the document head in sync with the current page.
export function useDocumentMeta({ title, description, canonical, image, type, jsonLd }) {
  const jsonText = JSON.stringify(jsonLd)

  useEffect(() => {
    document.title = title
    setMeta('name', 'description', description)
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', description)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:url', canonical)
    setMeta('property', 'og:image', image)
    setMeta('property', 'og:site_name', SITE_NAME)
    setMeta('name', 'twitter:card', 'summary_large_image')
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', description)
    setMeta('name', 'twitter:image', image)
    upsert(
      'link[rel="canonical"]',
      () => Object.assign(document.createElement('link'), { rel: 'canonical' }),
      (el) => el.setAttribute('href', canonical),
    )
    upsert(
      'script#seo-jsonld',
      () => Object.assign(document.createElement('script'), { id: 'seo-jsonld', type: 'application/ld+json' }),
      (el) => {
        el.textContent = jsonText
      },
    )
  }, [title, description, canonical, image, type, jsonText])
}
