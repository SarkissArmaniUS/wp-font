// Client for the reactions route of the wp-post-reactions plugin.
import { WP_URL } from './config'

async function request(postId, method, body) {
  if (!WP_URL) throw new Error('VITE_WP_URL is not set')
  const res = await fetch(`${WP_URL}/wp-json/wpfront/v1/reactions/${postId}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const error = new Error(`HTTP ${res.status}`)
    error.status = res.status
    throw error
  }
  return res.json()
}

/** Counters and the visitor's own reaction: { post_id, counts, mine }. */
export const fetchReactions = (postId) => request(postId, 'GET')

/** Adds or changes the visitor's reaction. */
export const addReaction = (postId, reaction) => request(postId, 'POST', { reaction })

/** Removes the visitor's reaction. */
export const removeReaction = (postId) => request(postId, 'DELETE')
