const REACTION_TYPES = [
  { key: 'like', icon: '👍', label: 'Like' },
  { key: 'love', icon: '❤️', label: 'Love' },
  { key: 'insight', icon: '💡', label: 'Insightful' },
]

export default function Reactions({ status, counts, mine, error, pending, toggle }) {
  if (status === 'snapshot') {
    return (
      <section className="reactions reactions--note">
        <p>Reactions need a live WordPress with the plugin.</p>
      </section>
    )
  }
  if (status !== 'ready') return null

  // The total is derived from the per-type counters, so it updates together with them.
  const total = Object.values(counts).reduce((sum, n) => sum + n, 0)

  return (
    <section className="reactions" aria-label="Reactions">
      <div className="reactions__head">
        <h2 className="reactions__title">What do you think?</h2>
        <span className="reactions__total">{total === 0 ? 'Be the first to react' : `${total} ${total === 1 ? 'reaction' : 'reactions'}`}</span>
      </div>
      <div className="reactions__list">
        {REACTION_TYPES.map(({ key, icon, label }) => (
          <button
            key={key}
            type="button"
            className={`reaction${mine === key ? ' reaction--on' : ''}`}
            aria-pressed={mine === key}
            disabled={pending}
            onClick={() => toggle(key)}
          >
            <span aria-hidden="true">{icon}</span>
            <span>{label}</span>
            <strong>{counts[key]}</strong>
          </button>
        ))}
      </div>
      {error && (
        <p className="reactions__error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
