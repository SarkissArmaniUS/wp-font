import { useState } from 'react'
import Header from './components/Header'
import CategoryFilter from './components/CategoryFilter'
import PostList from './components/PostList'
import PostPage from './components/PostPage'
import WatchesPage from './components/WatchesPage'
import DemoModal from './components/DemoModal'
import { useCategories, usePost, usePosts, useWatches } from './hooks/useWpData'
import { useHashRoute } from './hooks/useHashRoute'
import { useReactions } from './hooks/useReactions'
import { useDocumentMeta } from './hooks/useDocumentMeta'
import { buildMeta, buildWatchesMeta } from './utils/seo'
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
  useDocumentMeta(page === 'watches' ? buildWatchesMeta() : buildMeta(page === 'post' ? single.post : null))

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
        ) : (
          <>
            <section className="hero">
              <div className="hero__text">
                <p className="eyebrow">{BRAND} · Demo brand</p>
                <h1>
                  Precision,
                  <br />
                  in every moment.
                </h1>
                <p className="hero__lead">
                  A demo watch brand. The collection and the journal live in WordPress and reach this React front end
                  through the REST API.
                </p>
                <div className="hero__actions">
                  <a className="btn" href="#/watches">
                    Explore the collection
                  </a>
                  <a className="link" href="#journal">
                    Read the journal
                  </a>
                </div>
              </div>
              <div className="hero__media">
                <img
                  className="hero__image"
                  src="/hero-watch.webp"
                  width="900"
                  height="900"
                  alt="A rugged gold and black chronograph watch"
                />
              </div>
              <p className="hero__credit">3D model: Chronograph Watch by Eric Chadwick (DGG), CC BY 4.0</p>
            </section>
            <section className="journal" id="journal" aria-labelledby="journal-title">
              <h2 id="journal-title" className="section-title">Journal</h2>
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
            <section className="built" aria-labelledby="built-title">
              <h2 id="built-title" className="section-title">Under the hood</h2>
              <ul className="flow" aria-label="Data flow">
                <li>WordPress</li>
                <li className="flow__arrow" aria-hidden="true">→</li>
                <li>REST API</li>
                <li className="flow__arrow" aria-hidden="true">→</li>
                <li>React + Three.js</li>
              </ul>
              <p className="built__text">
                Custom post type for watches, custom Gutenberg blocks and a reactions plugin on the WordPress side.
                Tests and CI on the front end.
              </p>
            </section>
          </>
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
