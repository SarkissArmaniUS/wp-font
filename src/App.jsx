import { useState } from 'react'
import Header from './components/Header'
import CategoryFilter from './components/CategoryFilter'
import PostList from './components/PostList'
import PostPage from './components/PostPage'
import WatchesPage from './components/WatchesPage'
import ShowcasePage from './components/ShowcasePage'
import ArchitecturePage from './components/ArchitecturePage'
import DemoModal from './components/DemoModal'
import { useCategories, usePost, usePosts, useWatches } from './hooks/useWpData'
import { useHashRoute } from './hooks/useHashRoute'
import { useReactions } from './hooks/useReactions'
import { useDocumentMeta } from './hooks/useDocumentMeta'
import { buildHowItWorksMeta, buildMeta, buildWatchesMeta } from './utils/seo'
import { BRAND } from './brand'

const SEEN_KEY = 'demo-notice-seen'

// Storage can be blocked, so failures are ignored.
function wasSeen() {
  try {
    return localStorage.getItem(SEEN_KEY) === '1'
  } catch {
    return false
  }
}

export default function App() {
  const { name: page, slug } = useHashRoute()
  const [categoryId, setCategoryId] = useState(0)
  const [search, setSearch] = useState('')
  const [noticeOpen, setNoticeOpen] = useState(() => !wasSeen())
  const categories = useCategories()
  const { posts, live, loading, error } = usePosts({ categoryId, search })

  const single = usePost(slug)
  const watches = useWatches(page === 'watches')
  const reactions = useReactions(single.post?.id, single.live)
  // Each page gets its own metadata; the list and the loading state use the site defaults.
  useDocumentMeta(
    page === 'watches'
      ? buildWatchesMeta()
      : page === 'how'
        ? buildHowItWorksMeta()
        : buildMeta(page === 'post' ? single.post : null),
  )

  const closeNotice = () => {
    setNoticeOpen(false)
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      // ignore
    }
  }

  return (
    <>
      <Header
        live={page === 'post' ? single.live : page === 'watches' ? watches.live : live}
        current={page}
        onAbout={() => setNoticeOpen(true)}
      />
      {noticeOpen && <DemoModal onClose={closeNotice} />}
      <main className="wrap">
        {page === 'post' ? (
          <PostPage post={single.post} loading={single.loading} reactions={reactions} />
        ) : page === 'watches' ? (
          <WatchesPage watches={watches.watches} loading={watches.loading} error={watches.error} />
        ) : page === 'journal' ? (
          <section className="journal" aria-labelledby="journal-title">
            <header className="watches__head">
              <p className="eyebrow">{BRAND} · Articles</p>
              <h1 id="journal-title">Journal</h1>
              <p className="hero__lead">Notes on building a headless WordPress site with React and Three.js.</p>
            </header>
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
          </section>
        ) : page === 'how' ? (
          <ArchitecturePage />
        ) : (
          <ShowcasePage />
        )}
      </main>
      <footer className="footer">
        <div className="wrap footer__row">
          <span className="footer__brand">{BRAND}</span>
          <span>A demo project, not a real brand. WordPress, React and Three.js.</span>
        </div>
      </footer>
    </>
  )
}
