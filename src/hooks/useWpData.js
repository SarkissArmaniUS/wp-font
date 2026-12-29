import { useEffect, useState } from 'react'
import { fetchCategories, fetchPosts } from '../api/wp'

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
