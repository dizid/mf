import { describe, it, expect } from 'vitest'
import { NextRequest } from 'next/server'
import { isLoginOnlyPath, middleware } from '@/middleware'

// T-0917: visitors browse freely; only data-changing and paid-AI pages need the login
describe('isLoginOnlyPath', () => {
  it.each(['/projects/new', '/projects/batch', '/projects/abc-123/ai-evaluate', '/projects/abc-123/ai-evaluate/'])(
    'needs login: %s',
    (path) => expect(isLoginOnlyPath(path)).toBe(true),
  )

  it.each(['/', '/projects', '/projects/abc-123', '/compare', '/pricing', '/evaluations/xyz', '/login'])(
    'public: %s',
    (path) => expect(isLoginOnlyPath(path)).toBe(false),
  )
})

describe('middleware', () => {
  it('lets visitors open a project page', () => {
    const res = middleware(new NextRequest('https://example.test/projects/abc'))
    expect(res.headers.get('location')).toBeNull()
  })

  it('sends visitors from the AI page to login, with a way back', () => {
    const res = middleware(new NextRequest('https://example.test/projects/abc/ai-evaluate'))
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('https://example.test/login?next=%2Fprojects%2Fabc%2Fai-evaluate')
  })

  it('lets the logged-in owner open the AI page', () => {
    const req = new NextRequest('https://example.test/projects/abc/ai-evaluate', {
      headers: { cookie: 'app_auth=authenticated' },
    })
    expect(middleware(req).headers.get('location')).toBeNull()
  })
})
