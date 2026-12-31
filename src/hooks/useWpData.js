import { useEffect, useState } from 'react'
import { fetchCategories, fetchPostBySlug, fetchPosts, fetchWatches } from '../api/wp'
import { normalizeWatch } from '../utils/watch'

export function useCategories() {
  const [categories, setCategories] = useState([])
  useEffect(() => {
    let ignore = false
    fetchCategories().then(({ data }) => {
      if (!ignore) setCategories(data)
    })
    return () => {
      ignore = true
    }
  }, [])
  return categories
}

export function usePosts({ categoryId, search }) {
  const [state, setState] = useState({ posts: [], live: null, loading: true, error: null })

  useEffect(() => {
    let ignore = false
    // Debounce to avoid a request on every keystroke.
    const timer = setTimeout(() => {
      setState((s) => ({ ...s, loading: true, error: null }))
      fetchPosts({ categoryId, search })
        .then(({ data, live }) => {
          if (!ignore) setState({ posts: data, live, loading: false, error: null })
        })
        .catch((error) => {
          if (!ignore) setState({ posts: [], live: false, loading: false, error })
        })
    }, 250)
    return () => {
      ignore = true
      clearTimeout(timer)
    }
  }, [categoryId, search])

  return state
}

export function usePost(slug) {
  const [state, setState] = useState({ slug: null, post: null, live: null })

  useEffect(() => {
    if (!slug) return
    let ignore = false
    fetchPostBySlug(slug)
      .then(({ data, live }) => {
        if (!ignore) setState({ slug, post: data, live })
      })
      .catch(() => {
        if (!ignore) setState({ slug, post: null, live: false })
      })
    return () => {
      ignore = true
    }
  }, [slug])

  // Loading until the stored result belongs to the requested slug.
  const ready = state.slug === slug
  return { post: ready ? state.post : null, live: ready ? state.live : null, loading: !ready }
}

// Loads the watches only while their page is open.
export function useWatches(enabled) {
  const [state, setState] = useState({ watches: [], live: null, loading: true, error: null })

  useEffect(() => {
    if (!enabled) return
    let ignore = false
    fetchWatches()
      .then(({ data, live }) => {
        if (!ignore) setState({ watches: data.map(normalizeWatch), live, loading: false, error: null })
      })
      .catch((error) => {
        if (!ignore) setState({ watches: [], live: false, loading: false, error })
      })
    return () => {
      ignore = true
    }
  }, [enabled])

  return state
}
