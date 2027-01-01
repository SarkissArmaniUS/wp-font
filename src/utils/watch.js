import { htmlToText } from './post'

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i

export const DEFAULT_COLORS = { case: '#c9ccd1', dial: '#f4f1ea', strap: '#5b3a29' }

// A color from WordPress is used only when it is a valid hex value.
const pickColor = (value, fallback) => (typeof value === 'string' && HEX.test(value) ? value : fallback)

// The model file may be a path on the same site or a full http(s) address, nothing else.
const pickModelUrl = (value) =>
  typeof value === 'string' && /^(https?:\/\/|\/(?!\/))/i.test(value.trim()) ? value.trim() : ''

// Turns a WordPress "Watch" post into the shape the page and the 3D model use.
export function normalizeWatch(raw) {
  const meta = raw.meta ?? {}
  const price = Number(meta.wppr_price)
  return {
    id: raw.id,
    name: htmlToText(raw.title?.rendered) || 'Watch',
    description: htmlToText(raw.excerpt?.rendered) || htmlToText(raw.content?.rendered),
    price: Number.isFinite(price) && price > 0 ? price : 0,
    modelUrl: pickModelUrl(meta.wppr_model_url),
    liteUrl: pickModelUrl(meta.wppr_model_lite_url),
    credit: typeof meta.wppr_model_credit === 'string' ? meta.wppr_model_credit.trim() : '',
    colors: {
      case: pickColor(meta.wppr_case_color, DEFAULT_COLORS.case),
      dial: pickColor(meta.wppr_dial_color, DEFAULT_COLORS.dial),
      strap: pickColor(meta.wppr_strap_color, DEFAULT_COLORS.strap),
    },
  }
}

export function formatPrice(price) {
  if (!price) return 'Price on request'
  const digits = Number.isInteger(price) ? 0 : 2
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(price)
}

// Light ink on dark backgrounds and dark ink on light ones, so markers and hands stay readable.
export function contrastColor(hex) {
  const full = hex.length === 4 ? `#${[...hex.slice(1)].map((c) => c + c).join('')}` : hex
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(full.slice(i, i + 2), 16))
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance < 0.5 ? '#f2eee3' : '#1b1f2a'
}

// Hand angles in radians, clockwise from 12 o'clock. Without "smooth" the second hand ticks.
export function handAngles(date, { smooth = true } = {}) {
  const seconds = date.getSeconds() + (smooth ? date.getMilliseconds() / 1000 : 0)
  const minutes = date.getMinutes() + seconds / 60
  const hours = (date.getHours() % 12) + minutes / 60
  const full = Math.PI * 2
  return { hour: (hours / 12) * full, minute: (minutes / 60) * full, second: (seconds / 60) * full }
}
