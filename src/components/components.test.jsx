import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CategoryFilter from './CategoryFilter'
import Header from './Header'
import PostList from './PostList'
import PostPage from './PostPage'
import { makePost } from '../test/fixtures'

describe('CategoryFilter', () => {
  const categories = [
    { id: 3, name: 'Technology' },
    { id: 4, name: 'Design' },
  ]

  it('marks the active category and reports clicks', async () => {
    const onChange = vi.fn()
    render(<CategoryFilter categories={categories} activeId={4} onChange={onChange} />)

    expect(screen.getByRole('button', { name: 'Design' })).toHaveClass('chip--on')
    expect(screen.getByRole('button', { name: 'All' })).not.toHaveClass('chip--on')

    await userEvent.click(screen.getByRole('button', { name: 'Technology' }))
    expect(onChange).toHaveBeenCalledWith(3)

    await userEvent.click(screen.getByRole('button', { name: 'All' }))
    expect(onChange).toHaveBeenCalledWith(0)
  })
})

describe('Header badge', () => {
  it.each([
    [null, /loading/],
    [true, /live WP API/],
    [false, /snapshot/],
  ])('shows the right label for live=%s', (live, label) => {
    render(<Header live={live} />)
    expect(screen.getByText(label)).toBeInTheDocument()
  })
})

describe('Header navigation', () => {
  it('marks the current page', () => {
    const { rerender } = render(<Header live current="watches" />)
    expect(screen.getByRole('link', { name: 'Collection' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'Journal' })).not.toHaveAttribute('aria-current')

    rerender(<Header live current="journal" />)
    expect(screen.getByRole('link', { name: 'Journal' })).toHaveAttribute('aria-current', 'page')

    rerender(<Header live current="how" />)
    expect(screen.getByRole('link', { name: 'How it works' })).toHaveAttribute('aria-current', 'page')
  })
})

describe('PostList', () => {
  it('renders loading, error and empty states', () => {
    const { rerender } = render(<PostList posts={[]} loading error={null} />)
    expect(screen.getByText('Loading posts…')).toBeInTheDocument()

    rerender(<PostList posts={[]} loading={false} error={new Error('x')} />)
    expect(screen.getByText('Failed to load posts.')).toBeInTheDocument()

    rerender(<PostList posts={[]} loading={false} error={null} />)
    expect(screen.getByText('Nothing found.')).toBeInTheDocument()
  })

  it('renders a card linking to the post by slug', () => {
    render(<PostList posts={[makePost()]} loading={false} error={null} />)
    expect(screen.getByRole('link')).toHaveAttribute('href', '#/post/hello')
    expect(screen.getByText('Hello world')).toBeInTheDocument()
    expect(screen.getByText('Technology')).toBeInTheDocument()
  })
})

describe('PostPage', () => {
  it('shows loading, not-found and the post content', () => {
    const { rerender } = render(<PostPage post={null} loading />)
    expect(screen.getByText('Loading post…')).toBeInTheDocument()

    rerender(<PostPage post={null} loading={false} />)
    expect(screen.getByText('Post not found.')).toBeInTheDocument()

    rerender(<PostPage post={makePost()} loading={false} />)
    expect(screen.getByRole('heading', { name: 'Hello world' })).toBeInTheDocument()
    expect(screen.getByText('Full content')).toBeInTheDocument()
  })

  it('keeps the card markup of the plugin GitHub block', () => {
    const html =
      '<div class="wp-block-wpfront-github-repo wppr-github"><a class="wppr-github__name" href="https://github.com/o/n">o/n</a></div>'
    render(<PostPage post={makePost({ content: { rendered: html } })} loading={false} />)
    expect(screen.getByRole('link', { name: 'o/n' })).toHaveAttribute('href', 'https://github.com/o/n')
  })

  it('strips scripts from post content', () => {
    const post = makePost({ content: { rendered: '<p>Safe</p><script>window.hacked = 1</script>' } })
    const { container } = render(<PostPage post={post} loading={false} />)
    expect(container.querySelector('script')).toBeNull()
    expect(screen.getByText('Safe')).toBeInTheDocument()
  })
})
