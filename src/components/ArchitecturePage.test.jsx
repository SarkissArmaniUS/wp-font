import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import ArchitecturePage from './ArchitecturePage'

describe('ArchitecturePage', () => {
  it('shows the heading and a labelled diagram', () => {
    render(<ArchitecturePage />)
    expect(screen.getByRole('heading', { level: 1, name: 'How it works' })).toBeInTheDocument()
    expect(screen.getByRole('img', { name: /Diagram: WordPress with the plugin sends content/ })).toBeInTheDocument()
  })

  it('lists every step as a numbered item', () => {
    render(<ArchitecturePage />)
    const section = screen.getByRole('region', { name: 'Step by step' })
    expect(within(section).getAllByRole('listitem')).toHaveLength(6)
  })

  it('lists the project features', () => {
    render(<ArchitecturePage />)
    const section = screen.getByRole('region', { name: 'Everything in the project' })
    expect(within(section).getAllByRole('listitem')).toHaveLength(12)
  })

  it('links to the source code and the collection', () => {
    render(<ArchitecturePage />)
    expect(screen.getByRole('link', { name: 'Source on GitHub' })).toHaveAttribute('href', expect.stringContaining('github.com'))
    expect(screen.getByRole('link', { name: 'See the 3D collection' })).toHaveAttribute('href', '#/watches')
  })
})
