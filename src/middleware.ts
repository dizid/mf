import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { AUTH_COOKIE_NAME, isValidAuthToken } from '@/lib/auth-token'

// Visitors can browse the app (dashboard, projects, compare, evaluations,
// pricing) without logging in. Only the pages that exist to change data or
// start a paid AI run need the password. The API routes check the login
// themselves (POST/AI/Stripe), so /api is not handled here.
//
// Login-only pages:
//   /projects/new            add a project (writes to the database)
//   /projects/batch          add + AI-evaluate many projects (paid AI)
//   /projects/<id>/ai-evaluate  AI evaluation (xAI, Firecrawl, PageSpeed)
export function isLoginOnlyPath(pathname: string): boolean {
  return (
    pathname === '/projects/new' ||
    pathname === '/projects/batch' ||
    /^\/projects\/[^/]+\/ai-evaluate\/?$/.test(pathname)
  )
}

export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  if (!isLoginOnlyPath(pathname)) {
    return NextResponse.next()
  }

  const isAuthenticated = await isValidAuthToken(request.cookies.get(AUTH_COOKIE_NAME)?.value)
  if (isAuthenticated) {
    return NextResponse.next()
  }

  // Send the visitor to the login page, and back here after logging in
  const loginUrl = new URL('/login', request.url)
  loginUrl.searchParams.set('next', pathname + search)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/projects/:path*'],
}
