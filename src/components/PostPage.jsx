import Reactions from './Reactions'
import { formatDate, getCategoryName, getImage, getImageAlt, readingTime, sanitize, stripReactionsBlock } from '../utils/post'

export default function PostPage({ post, loading, reactions }) {
  if (loading) return <p className="status">Loading post…</p>
  if (!post) {
    return (
      <article className="article">
        <a className="back" href="#/journal">← Back to the journal</a>
        <p className="status">Post not found.</p>
      </article>
    )
  }
  return (
    <article className="article">
      <a className="back" href="#/journal">← Back to the journal</a>
      <div className="card__meta">
        <span className="tag">{getCategoryName(post)}</span>
        <span className="meta">{readingTime(post)} min read</span>
      </div>
      <h1 dangerouslySetInnerHTML={{ __html: sanitize(post.title.rendered) }} />
      <time className="meta" dateTime={post.date}>{formatDate(post.date)}</time>
      {getImage(post) && <img className="article__cover" src={getImage(post)} alt={getImageAlt(post)} />}
      <div className="article__body" dangerouslySetInnerHTML={{ __html: sanitize(stripReactionsBlock(post.content.rendered)) }} />
      {reactions && <Reactions {...reactions} />}
    </article>
  )
}
