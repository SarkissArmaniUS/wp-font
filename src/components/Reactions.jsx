import { useEffect, useRef } from 'react'
import { bumpNumber, popElement, staggerIn } from '../utils/motion'

const REACTION_TYPES = [
  { key: 'like', icon: '👍', label: 'Like' },
  { key: 'love', icon: '❤️', label: 'Love' },
  { key: 'insight', icon: '💡', label: 'Insightful' },
]

// The counter slides in whenever its value changes, but not on the first render.
function Count({ value }) {
  const ref = useRef(null)
  const previous = useRef(value)
  useEffect(() => {
    if (previous.current !== value) bumpNumber(ref.current)
    previous.current = value
  }, [value])
  return <strong ref={ref}>{value}</strong>
}

function ReactionList({ counts, mine, pending, toggle }) {
  const list = useRef(null)
  useEffect(() => staggerIn(list.current.children), [])

  const choose = (key, button) => {
    // The pop plays only when a reaction is turned on, not when it is removed.
    if (mine !== key) popElement(button)
    toggle(key)
  }

  return (
    <div className="reactions__list" ref={list}>
      {REACTION_TYPES.map(({ key, icon, label }) => (
        <button
          key={key}
          type="button"
          className={`reaction${mine === key ? ' reaction--on' : ''}`}
          aria-pressed={mine === key}
          disabled={pending}
          onClick={(e) => choose(key, e.currentTarget)}
        >
          <span aria-hidden="true">{icon}</span>
          <span>{label}</span>
          <Count value={counts[key]} />
        </button>
      ))}
    </div>
  )
}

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
      <ReactionList counts={counts} mine={mine} pending={pending} toggle={toggle} />
      {error && (
        <p className="reactions__error" role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
