import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'

// Simulate the live failure on mf33.netlify.app (T-0978): DATABASE_URL is not
// set, so the first database call fails with "Error connecting to database".
vi.mock('@/lib/password-auth', () => ({
  getDefaultUserId: vi.fn(() =>
    Promise.reject(new Error('Error connecting to database: fetch failed'))
  ),
  isProUser: vi.fn(() =>
    Promise.reject(new Error('Error connecting to database: fetch failed'))
  ),
}))

import HomePage from '@/app/page'
import ProjectsPage from '@/app/projects/page'

describe('pages when the database is unreachable', () => {
  let consoleErrorSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    // The pages log the failure server-side; keep test output clean
    consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    consoleErrorSpy.mockRestore()
  })

  it('home page renders a notice with a retry link instead of throwing', async () => {
    render(await HomePage())

    expect(screen.getByRole('heading', { name: 'Portfolio' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent("App data can't be loaded right now")
    expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/')
    // No misleading "0 apps tracked" / "No apps yet" empty state
    expect(screen.queryByText(/apps tracked/)).not.toBeInTheDocument()
    expect(consoleErrorSpy).toHaveBeenCalled()
  })

  it('projects page renders a notice with a retry link instead of throwing', async () => {
    render(await ProjectsPage())

    expect(screen.getByRole('heading', { name: 'Projects' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent("App data can't be loaded right now")
    expect(screen.getByRole('link', { name: 'Try again' })).toHaveAttribute('href', '/projects')
    expect(screen.queryByText(/apps registered/)).not.toBeInTheDocument()
    expect(consoleErrorSpy).toHaveBeenCalled()
  })
})
