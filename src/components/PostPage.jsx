import { formatDate, getCategoryName, getImage, getImageAlt, sanitize } from '../utils/post'

export default function PostPage({ post, loading }) {
  if (loading) return <p className="status">Loading post…</p>
  if (!post) {
    return (
      <article className="article">
        <a className="back" href="#/">← All articles</a>
        <p className="status">Post not found.</p>
      </article>
    )
  }
  return (
    <article className="article">
      <a className="back" href="#/">← All articles</a>
      <div className="cat">{getCategoryName(post)}</div>
      <h1 dangerouslySetInnerHTML={{ __html: sanitize(post.title.rendered) }} />
      <time className="meta" dateTime={post.date}>{formatDate(post.date)}</time>
      {getImage(post) && <img src={getImage(post)} alt={getImageAlt(post)} />}
      <div className="article__body" dangerouslySetInnerHTML={{ __html: sanitize(post.content.rendered) }} />
    </article>
  )
}
