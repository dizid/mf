import { describe, it, expect, vi, beforeEach } from 'vitest'

const { notFound, select } = vi.hoisted(() => ({
  notFound: vi.fn(() => {
    throw new Error('NOT_FOUND')
  }),
  select: vi.fn(),
}))
vi.mock('next/navigation', () => ({ notFound, useRouter: () => ({}) }))
vi.mock('@/lib/db', () => ({ db: { select }, projects: {}, evaluations: {} }))

import ProjectPage from '../projects/[id]/page'
import EvaluationPage from '../evaluations/[id]/page'
import AIEvaluatePage from '../projects/[id]/ai-evaluate/page'
import { DataUnavailable } from '@/components/DataUnavailable'

const pages = [ProjectPage, EvaluationPage, AIEvaluatePage]
const params = (id: string) => ({ params: Promise.resolve({ id }) })

describe('detail pages', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  it('shows Page not found for an id that is not a UUID, without querying', async () => {
    for (const Page of pages) {
      await expect(Page(params('abc'))).rejects.toThrow('NOT_FOUND')
    }
    expect(select).not.toHaveBeenCalled()
  })

  it('shows the data unavailable notice when the database is down', async () => {
    select.mockImplementation(() => {
      throw new Error('connection refused')
    })
    for (const Page of pages) {
      const element = await Page(params('00000000-0000-0000-0000-000000000000'))
      expect(element.props.children.type).toBe(DataUnavailable)
    }
  })
})
