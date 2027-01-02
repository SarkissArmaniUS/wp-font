import { describe, expect, it } from 'vitest'
import { SITE_URL, buildHowItWorksMeta, buildMeta, buildWatchesMeta, truncate } from './seo'
import { makePost } from '../test/fixtures'

describe('truncate', () => {
  it('keeps short text and cuts long text at a word boundary', () => {
    expect(truncate('short text')).toBe('short text')
    const cut = truncate('word '.repeat(80), 60)
    expect(cut.length).toBeLessThanOrEqual(60)
    expect(cut.endsWith('…')).toBe(true)
    expect(cut).not.toMatch(/wor…$/)
  })
})

describe('buildMeta', () => {
  it('returns site defaults for the home page', () => {
    const meta = buildMeta(null)
    expect(meta.title).toBe('Kairos: watches and journal')
    expect(meta.canonical).toBe(`${SITE_URL}/`)
    expect(meta.image).toBe(`${SITE_URL}/og-default.png`)
    expect(meta.type).toBe('website')
    expect(meta.jsonLd['@type']).toBe('WebSite')
  })

  it('builds post metadata from the post data', () => {
    const meta = buildMeta(makePost({ title: { rendered: 'A &amp; B' } }))
    expect(meta.title).toBe('A & B | Kairos')
    expect(meta.description).toBe('Short excerpt')
    expect(meta.canonical).toBe(`${SITE_URL}/#/post/hello`)
    expect(meta.type).toBe('article')
    expect(meta.jsonLd).toMatchObject({ '@type': 'BlogPosting', headline: 'A & B', datePublished: '2026-10-08T10:00:00' })
  })

  it('makes the cover image absolute and falls back to the default image', () => {
    expect(buildMeta(makePost()).image).toBe(`${SITE_URL}/img/hello.svg`)
    const external = makePost({ _embedded: { 'wp:featuredmedia': [{ source_url: 'http://wp.test/a.jpg' }] } })
    expect(buildMeta(external).image).toBe('http://wp.test/a.jpg')
    expect(buildMeta(makePost({ _embedded: {} })).image).toBe(`${SITE_URL}/og-default.png`)
  })

  it('uses the content when there is no excerpt and strips tags', () => {
    const meta = buildMeta(makePost({ excerpt: { rendered: '' }, content: { rendered: '<p>Body <b>text</b></p>' } }))
    expect(meta.description).toBe('Body text')
  })

  it('adds dateModified only when the post has it', () => {
    expect(buildMeta(makePost()).jsonLd).not.toHaveProperty('dateModified')
    expect(buildMeta(makePost({ modified: '2026-10-09T10:00:00' })).jsonLd.dateModified).toBe('2026-10-09T10:00:00')
  })
})

describe('buildWatchesMeta', () => {
  it('describes the watches page', () => {
    const meta = buildWatchesMeta()
    expect(meta.title).toBe('Collection | Kairos')
    expect(meta.canonical).toBe(`${SITE_URL}/#/watches`)
    expect(meta.jsonLd['@type']).toBe('CollectionPage')
  })
})

describe('buildHowItWorksMeta', () => {
  it('describes the architecture page', () => {
    const meta = buildHowItWorksMeta()
    expect(meta.title).toBe('How it works | Kairos')
    expect(meta.canonical).toBe(`${SITE_URL}/#/how-it-works`)
    expect(meta.jsonLd['@type']).toBe('WebPage')
  })
})
