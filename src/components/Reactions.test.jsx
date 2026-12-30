import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Reactions from './Reactions'

const base = {
  status: 'ready',
  counts: { like: 2, love: 0, insight: 5 },
  mine: null,
  error: '',
  pending: false,
  toggle: () => {},
}

describe('Reactions', () => {
  it('renders nothing while idle, loading or unavailable', () => {
    for (const status of ['idle', 'loading', 'unavailable']) {
      const { container, unmount } = render(<Reactions {...base} status={status} />)
      expect(container).toBeEmptyDOMElement()
      unmount()
    }
  })

  it('explains that reactions need a live WordPress in snapshot mode', () => {
    render(<Reactions {...base} status="snapshot" />)
    expect(screen.getByText(/need a live WordPress/)).toBeInTheDocument()
    expect(screen.queryByRole('button')).toBeNull()
  })

  it('shows counters, marks the own reaction and reports clicks', async () => {
    const toggle = vi.fn()
    render(<Reactions {...base} mine="insight" toggle={toggle} />)

    expect(screen.getByRole('button', { name: /Insightful/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Like/ })).toHaveAttribute('aria-pressed', 'false')
    expect(screen.getByRole('button', { name: /Like/ })).toHaveTextContent('2')

    await userEvent.click(screen.getByRole('button', { name: /Love/ }))
    expect(toggle).toHaveBeenCalledWith('love')
  })

  it('shows the total of all reactions', () => {
    const { rerender } = render(<Reactions {...base} counts={{ like: 0, love: 0, insight: 0 }} />)
    expect(screen.getByText('Be the first to react')).toBeInTheDocument()

    rerender(<Reactions {...base} counts={{ like: 1, love: 0, insight: 0 }} />)
    expect(screen.getByText('1 reaction')).toBeInTheDocument()

    rerender(<Reactions {...base} />)
    expect(screen.getByText('7 reactions')).toBeInTheDocument()
  })

  it('disables buttons while saving and shows errors', () => {
    render(<Reactions {...base} pending error="Could not save your reaction." />)
    expect(screen.getByRole('button', { name: /Like/ })).toBeDisabled()
    expect(screen.getByRole('alert')).toHaveTextContent('Could not save')
  })
})
