import { formatDate, getCategoryName, getImage, getImageAlt, sanitize } from '../utils/post'

export default function PostCard({ post }) {
  const image = getImage(post)
  return (
    <a className="card" href={`#/post/${encodeURIComponent(post.slug)}`}>
      {image && <img src={image} alt={getImageAlt(post)} loading="lazy" />}
      <div className="card__body">
        <div className="cat">{getCategoryName(post)}</div>
        <h3 dangerouslySetInnerHTML={{ __html: sanitize(post.title.rendered) }} />
        <div className="card__excerpt" dangerouslySetInnerHTML={{ __html: sanitize(post.excerpt.rendered) }} />
        <time className="meta" dateTime={post.date}>
          {formatDate(post.date)}
        </time>
      </div>
    </a>
  )
}
