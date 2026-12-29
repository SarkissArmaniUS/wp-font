import PostCard from './PostCard'

export default function PostList({ posts, loading, error }) {
  if (error) return <p className="status">Failed to load posts.</p>
  if (loading && !posts.length) return <p className="status">Loading posts…</p>
  if (!posts.length) return <p className="status">Nothing found.</p>
  return (
    <div className="grid">
      {posts.map((p, i) => (
        <PostCard key={p.id} post={p} featured={i === 0 && posts.length > 2} />
      ))}
    </div>
  )
}
