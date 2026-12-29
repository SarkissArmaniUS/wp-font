import DOMPurify from 'dompurify'

export const getImage = (post) => post._embedded?.['wp:featuredmedia']?.[0]?.source_url ?? ''
export const getImageAlt = (post) => post._embedded?.['wp:featuredmedia']?.[0]?.alt_text ?? ''
export const getCategoryName = (post) => post._embedded?.['wp:term']?.[0]?.[0]?.name ?? ''

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })

// Always sanitize external HTML before rendering it.
export const sanitize = (html) => DOMPurify.sanitize(html)
