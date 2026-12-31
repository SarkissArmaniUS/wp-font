import DOMPurify from 'dompurify'

export const getImage = (post) => post._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? ''
export const getImageAlt = (post) => post._embedded?.['wp:featuredmedia']?.[0]?.alt_text ?? ''
export const getCategoryName = (post) => post._embedded?.['wp:term']?.[0]?.[0]?.name ?? ''

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })

// Estimated reading time in minutes, based on about 200 words per minute.
export const readingTime = (post) => {
  const words = post.content.rendered.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

// Always sanitize external HTML before rendering it.
export const sanitize = (html) => DOMPurify.sanitize(html)

// WordPress renders the reactions block into the post body. React shows its own live
// version, so the static copy is removed to avoid a duplicate with stale counters.
export const stripReactionsBlock = (html) => {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  doc.querySelectorAll('.wp-block-wpfront-reactions').forEach((el) => el.remove())
  return doc.body.innerHTML
}

// Plain text of an HTML fragment, used for titles and descriptions.
export const htmlToText = (html) => {
  const doc = new DOMParser().parseFromString(html ?? '', 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}
