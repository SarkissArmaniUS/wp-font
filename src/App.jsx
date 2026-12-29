import { useState } from 'react'
import Header from './components/Header'
import CategoryFilter from './components/CategoryFilter'
import PostList from './components/PostList'
import PostPage from './components/PostPage'
import { useCategories, usePosts } from './hooks/useWpData'
import { useHashRoute } from './hooks/useHashRoute'

export default function App() {
  const slug = useHashRoute()
  const [categoryId, setCategoryId] = useState(0)
  const [search, setSearch] = useState('')
  const categories = useCategories()
  const { posts, live, loading, error } = usePosts({ categoryId, search })

  const current = slug ? posts.find((p) => p.slug === slug) : null

  return (
    <>
      <Header live={live} />
      <main className="wrap">
        {slug ? (
          <PostPage post={current} />
        ) : (
          <>
            <section className="hero">
              <h1>Content in WordPress. Interface in React.</h1>
              <p>Posts, categories and images come through the REST API. Fully custom design.</p>
            </section>
            <div className="bar">
              <CategoryFilter categories={categories} activeId={categoryId} onChange={setCategoryId} />
              <input
                className="search"
                type="search"
                placeholder="Search…"
                aria-label="Search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <PostList posts={posts} loading={loading} error={error} />
          </>
        )}
      </main>
      <footer className="footer">
        <div className="wrap">Demo: WordPress CMS + React via REST API</div>
      </footer>
    </>
  )
}
