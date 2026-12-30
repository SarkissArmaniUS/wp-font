import { useEffect, useState } from 'react'
import { addReaction, fetchReactions, removeReaction } from '../api/reactions'

const EMPTY = { postId: null, counts: null, mine: null, failed: false, error: '', pending: false }

/**
 * Reactions for one post. Only runs when WordPress is live.
 * status: idle | snapshot | loading | unavailable | ready
 */
export function useReactions(postId, live) {
  const [state, setState] = useState(EMPTY)
  const enabled = Boolean(postId) && live === true

  useEffect(() => {
    if (!enabled) return
    let ignore = false
    fetchReactions(postId)
      .then((data) => {
        if (!ignore) setState({ ...EMPTY, postId, counts: data.counts, mine: data.mine })
      })
      .catch(() => {
        // Missing plugin or network error: hide the block instead of breaking the page.
        if (!ignore) setState({ ...EMPTY, postId, failed: true })
      })
    return () => {
      ignore = true
    }
  }, [postId, enabled])

  const ready = enabled && state.postId === postId

  let status = 'idle'
  if (postId && live === false) status = 'snapshot'
  else if (enabled && !ready) status = 'loading'
  else if (ready && state.failed) status = 'unavailable'
  else if (ready) status = 'ready'

  // Updates the UI at once and rolls back when the server rejects the change.
  const toggle = async (reaction) => {
    if (status !== 'ready' || state.pending) return
    const previous = state
    const removing = state.mine === reaction
    const counts = { ...state.counts }
    if (state.mine) counts[state.mine] -= 1
    if (!removing) counts[reaction] += 1
    setState({ ...state, counts, mine: removing ? null : reaction, pending: true, error: '' })

    try {
      const data = removing ? await removeReaction(postId) : await addReaction(postId, reaction)
      setState((s) => (s.postId === postId ? { ...s, counts: data.counts, mine: data.mine, pending: false } : s))
    } catch (e) {
      const error = e.status === 429 ? 'Too many requests. Try again in a minute.' : 'Could not save your reaction.'
      setState((s) => (s.postId === postId ? { ...previous, error } : s))
    }
  }

  return { status, counts: state.counts, mine: state.mine, error: state.error, pending: state.pending, toggle }
}
