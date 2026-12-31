import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import WatchesPage from './WatchesPage'
import { supportsWebGL } from '../utils/webgl'

// jsdom has no WebGL, so the viewer is replaced by a simple stand-in.
vi.mock('./WatchViewer', () => ({
  default: ({ colors, modelUrl }) => <div data-testid="viewer" data-case={colors.case} data-model={modelUrl || ''} />,
}))
vi.mock('../utils/webgl', () => ({ supportsWebGL: vi.fn(() => true) }))

const colors = (c) => ({ case: c, dial: '#ffffff', strap: '#000000' })
const watches = [
  { id: 1, name: 'Classic Steel', description: 'Calm.', price: 249, colors: colors('#c9ccd1') },
  { id: 2, name: 'Gold Marine', description: 'Blue.', price: 459, colors: colors('#c9a24a') },
  { id: 3, name: 'Chrono', description: 'Real file.', price: 389, colors: colors('#2b2d31'), modelUrl: '/m/chrono.gltf', credit: 'Author, CC BY 4.0' },
]

describe('WatchesPage', () => {
  it('shows loading, error and empty states', () => {
    const { rerender } = render(<WatchesPage watches={[]} loading error={null} />)
    expect(screen.getByText('Loading watches…')).toBeInTheDocument()

    rerender(<WatchesPage watches={[]} loading={false} error={new Error('x')} />)
    expect(screen.getByText('Could not load watches.')).toBeInTheDocument()

    rerender(<WatchesPage watches={[]} loading={false} error={null} />)
    expect(screen.getByText(/No watches yet/)).toBeInTheDocument()
  })

  it('shows the first watch and switches the model when another one is chosen', async () => {
    render(<WatchesPage watches={watches} loading={false} error={null} />)

    expect(screen.getByRole('heading', { level: 2, name: 'Classic Steel' })).toBeInTheDocument()
    expect(screen.getByText('$249', { selector: '.watches__price' })).toBeInTheDocument()
    expect(await screen.findByTestId('viewer')).toHaveAttribute('data-case', '#c9ccd1')

    await userEvent.click(screen.getByRole('button', { name: /Gold Marine/ }))

    expect(screen.getByRole('heading', { level: 2, name: 'Gold Marine' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Gold Marine/ })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: /Classic Steel/ })).toHaveAttribute('aria-pressed', 'false')
    expect(await screen.findByTestId('viewer')).toHaveAttribute('data-case', '#c9a24a')
  })

  it('passes the model file to the viewer and shows the credit of the author', async () => {
    render(<WatchesPage watches={watches} loading={false} error={null} />)
    expect(screen.queryByText(/3D model:/)).toBeNull()
    expect(await screen.findByTestId('viewer')).toHaveAttribute('data-model', '')

    await userEvent.click(screen.getByRole('button', { name: /Chrono/ }))

    expect(await screen.findByText(/3D model: Author, CC BY 4.0/)).toBeInTheDocument()
    expect(screen.getByTestId('viewer')).toHaveAttribute('data-model', '/m/chrono.gltf')
  })

  it('explains when the browser has no WebGL', () => {
    supportsWebGL.mockReturnValueOnce(false)
    render(<WatchesPage watches={watches} loading={false} error={null} />)
    expect(screen.getByText(/cannot show 3D graphics/)).toBeInTheDocument()
    expect(screen.queryByTestId('viewer')).toBeNull()
  })
})
