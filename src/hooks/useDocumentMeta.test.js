import { describe, expect, it } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useDocumentMeta } from './useDocumentMeta'
import { buildMeta } from '../utils/seo'
import { makePost } from '../test/fixtures'

const meta = (name) => document.head.querySelector(`meta[name="${name}"]`)?.getAttribute('content')
const og = (name) => document.head.querySelector(`meta[property="og:${name}"]`)?.getAttribute('content')

describe('useDocumentMeta', () => {
  it('writes the title, social tags, canonical link and JSON-LD', () => {
    renderHook(() => useDocumentMeta(buildMeta(makePost())))
    expect(document.title).toBe('Hello world | Blog.headless')
    expect(meta('description')).toBe('Short excerpt')
    expect(og('title')).toBe('Hello world | Blog.headless')
    expect(og('type')).toBe('article')
    expect(meta('twitter:card')).toBe('summary_large_image')
    expect(document.head.querySelector('link[rel="canonical"]').getAttribute('href')).toContain('#/post/hello')
    const json = JSON.parse(document.head.querySelector('script#seo-jsonld').textContent)
    expect(json['@type']).toBe('BlogPosting')
  })

  it('updates the same tags when the page changes without adding duplicates', () => {
    const { rerender } = renderHook(({ post }) => useDocumentMeta(buildMeta(post)), {
      initialProps: { post: makePost() },
    })
    rerender({ post: null })
    expect(document.title).toBe('Blog.headless: headless WordPress + React')
    expect(og('type')).toBe('website')
    expect(document.head.querySelectorAll('meta[property="og:title"]')).toHaveLength(1)
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1)
    expect(document.head.querySelectorAll('script#seo-jsonld')).toHaveLength(1)
  })
})
