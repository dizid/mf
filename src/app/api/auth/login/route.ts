import { NextResponse } from 'next/server'
import { verifyPassword, setAuthCookie } from '@/lib/password-auth'

export async function POST(request: Request) {
  try {
    const { password } = await request.json()

    if (!password) {
      return NextResponse.json({ error: 'Password required' }, { status: 400 })
    }

    if (verifyPassword(password)) {
      if (!(await setAuthCookie())) {
        console.error('AUTH_SECRET environment variable not set')
        return NextResponse.json({ error: 'Login is not configured' }, { status: 500 })
      }
      return NextResponse.json({ success: true })
    }

    return NextResponse.json({ error: 'Invalid password' }, { status: 401 })
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}
