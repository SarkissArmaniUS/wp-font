import { useEffect, useState } from 'react'

// Minimal hash router: "#/post/slug" -> slug, otherwise null.
const read = () => {
  const m = window.location.hash.match(/^#\/post\/(.+)$/)
  return m ? decodeURIComponent(m[1]) : null
}

export function useHashRoute() {
  const [slug, setSlug] = useState(read)
  useEffect(() => {
    const onChange = () => setSlug(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return slug
}
