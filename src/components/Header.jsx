export default function Header({ live }) {
  const label = live === null ? 'loading…' : live ? 'live WP API' : 'snapshot'
  return (
    <header className="header">
      <div className="wrap header__row">
        <a className="logo" href="#/">
          Blog<b>.</b>headless
        </a>
        <span className={`badge ${live ? 'badge--live' : ''}`}>● {label}</span>
      </div>
    </header>
  )
}
