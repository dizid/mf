import { describe, it, expect, vi } from 'vitest'
import { NextRequest } from 'next/server'
import { isLoginOnlyPath, middleware } from '@/middleware'
import { createAuthToken } from '@/lib/auth-token'

vi.stubEnv('APP_PASSWORD', 'test-password')
vi.stubEnv('AUTH_SECRET', 'test-secret-long-random-value')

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
  it('lets visitors open a project page', async () => {
    const res = await middleware(new NextRequest('https://example.test/projects/abc'))
    expect(res.headers.get('location')).toBeNull()
  })

  it('sends visitors from the AI page to login, with a way back', async () => {
    const res = await middleware(new NextRequest('https://example.test/projects/abc/ai-evaluate'))
    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('https://example.test/login?next=%2Fprojects%2Fabc%2Fai-evaluate')
  })

  it('rejects a hand-made cookie', async () => {
    const req = new NextRequest('https://example.test/projects/new', {
      headers: { cookie: 'app_auth=authenticated' },
    })
    expect((await middleware(req)).status).toBe(307)
  })

  it('rejects an expired or altered cookie', async () => {
    const expired = await createAuthToken(Date.now() - 31 * 24 * 60 * 60 * 1000)
    const [, signature] = (await createAuthToken())!.split('.')
    for (const value of [expired, `${Date.now() + 10 ** 12}.${signature}`]) {
      const req = new NextRequest('https://example.test/projects/new', {
        headers: { cookie: `app_auth=${value}` },
      })
      expect((await middleware(req)).status).toBe(307)
    }
  })

  it('lets the logged-in owner open the AI page', async () => {
    const req = new NextRequest('https://example.test/projects/abc/ai-evaluate', {
      headers: { cookie: `app_auth=${await createAuthToken()}` },
    })
    expect((await middleware(req)).headers.get('location')).toBeNull()
  })
})
