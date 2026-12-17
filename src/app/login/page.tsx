'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'

// Where to go after login: the page that asked for it (?next=, set by
// middleware.ts), but only if it resolves to this site. Returns the checked
// absolute URL, so values like //evil.com, /\evil.com or /.//evil.com go home.
function safeReturnUrl(next: string | null): string {
  if (!next) return '/'
  try {
    const target = new URL(next, window.location.origin)
    return target.origin === window.location.origin ? target.href : '/'
  } catch {
    return '/'
  }
}

export default function LoginPage() {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })

      if (res.ok) {
        router.push(safeReturnUrl(new URLSearchParams(window.location.search).get('next')))
        router.refresh()
      } else {
        setError('Wrong password')
      }
    } catch {
      setError('Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-surface-dark">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo / Title */}
        <div className="text-center">
          <h1 className="text-heading font-bold text-gray-900">App Rater</h1>
          <p className="text-body text-gray-600 mt-2">
            Owner login: needed to add projects and run AI evaluations
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full h-14 px-4 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            autoFocus
          />

          {error && (
            <p className="text-danger text-center font-medium">{error}</p>
          )}

          <Button type="submit" size="large" className="w-full" disabled={loading}>
            {loading ? 'Checking...' : 'Continue'}
          </Button>
        </form>
      </div>
    </div>
  )
}
