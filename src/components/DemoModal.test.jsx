import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DemoModal from './DemoModal'

describe('DemoModal', () => {
  it('explains the demo and closes via button, Escape and backdrop', async () => {
    const onClose = vi.fn()
    const { container } = render(<DemoModal onClose={onClose} />)
    expect(screen.getByRole('dialog', { name: 'About this demo' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Got it' }))
    await userEvent.keyboard('{Escape}')
    await userEvent.click(container.firstChild)
    expect(onClose).toHaveBeenCalledTimes(3)
  })

  it('does not close when the dialog itself is clicked', async () => {
    const onClose = vi.fn()
    render(<DemoModal onClose={onClose} />)
    await userEvent.click(screen.getByRole('dialog'))
    expect(onClose).not.toHaveBeenCalled()
  })
})
