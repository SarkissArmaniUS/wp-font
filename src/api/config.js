// WordPress address from the environment, without a trailing slash.
export const WP_URL = (import.meta.env.VITE_WP_URL || '').replace(/\/$/, '')
