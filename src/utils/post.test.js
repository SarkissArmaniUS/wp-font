import { describe, expect, it } from 'vitest'
import { formatDate, getCategoryName, getImage, getImageAlt, readingTime, sanitize } from './post'
import { makePost } from '../test/fixtures'

describe('post helpers', () => {
  it('reads embedded image, alt text and category', () => {
    const post = makePost()
    expect(getImage(post)).toBe('/img/hello.svg')
    expect(getImageAlt(post)).toBe('Hello cover')
    expect(getCategoryName(post)).toBe('Technology')
  })

  it('returns empty strings when embedded data is missing', () => {
    const post = makePost({ _embedded: undefined })
    expect(getImage(post)).toBe('')
    expect(getImageAlt(post)).toBe('')
    expect(getCategoryName(post)).toBe('')
  })

  it('formats dates in English', () => {
    expect(formatDate('2026-10-08T10:00:00')).toBe('October 8, 2026')
  })

  it('removes scripts and event handlers from HTML', () => {
    const dirty = '<p onclick="alert(1)">Hi</p><script>alert(2)</script>'
    const clean = sanitize(dirty)
    expect(clean).toContain('<p>Hi</p>')
    expect(clean).not.toContain('script')
    expect(clean).not.toContain('onclick')
  })

  it('estimates reading time from the content length', () => {
    const short = makePost({ content: { rendered: '<p>Just a few words</p>' } })
    const long = makePost({ content: { rendered: `<p>${'word '.repeat(450)}</p>` } })
    expect(readingTime(short)).toBe(1)
    expect(readingTime(long)).toBe(3)
  })
})
