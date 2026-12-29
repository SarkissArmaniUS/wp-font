import { formatDate, getCategoryName, getImage, getImageAlt, readingTime, sanitize } from '../utils/post'

export default function PostCard({ post, featured = false }) {
  const image = getImage(post)
  return (
    <a className={`card${featured ? ' card--featured' : ''}`} href={`#/post/${encodeURIComponent(post.slug)}`}>
      <div className="card__media">
        {image && <img src={image} alt={getImageAlt(post)} loading="lazy" />}
      </div>
      <div className="card__body">
        <div className="card__meta">
          <span className="tag">{getCategoryName(post)}</span>
          <span className="meta">{readingTime(post)} min read</span>
        </div>
        <h3 dangerouslySetInnerHTML={{ __html: sanitize(post.title.rendered) }} />
        <div className="card__excerpt" dangerouslySetInnerHTML={{ __html: sanitize(post.excerpt.rendered) }} />
        <time className="meta" dateTime={post.date}>
          {formatDate(post.date)}
        </time>
      </div>
    </a>
  )
}
