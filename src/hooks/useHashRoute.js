import { useEffect, useState } from 'react'

// Minimal hash router: "#/post/slug" -> post, "#/watches" -> watches, "#/journal" -> journal, "#/how-it-works" -> how, anything else -> home.
const read = () => {
  const hash = window.location.hash
  const post = hash.match(/^#\/post\/(.+)$/)
  if (post) return { name: 'post', slug: decodeURIComponent(post[1]) }
  if (hash === '#/watches') return { name: 'watches', slug: null }
  if (hash === '#/journal') return { name: 'journal', slug: null }
  if (hash === '#/how-it-works') return { name: 'how', slug: null }
  return { name: 'home', slug: null }
}

export function useHashRoute() {
  const [route, setRoute] = useState(read)
  useEffect(() => {
    const onChange = () => setRoute(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
