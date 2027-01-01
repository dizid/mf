// Value of the login cookie. It is derived from APP_PASSWORD with HMAC, so only
// the server can produce it: a hand-made cookie no longer counts as logged in.
// Uses Web Crypto so it runs in the middleware (edge) and in Node.

export const AUTH_COOKIE_NAME = 'app_auth'

/** The expected cookie value, or null when APP_PASSWORD is not configured. */
export async function getAuthToken(): Promise<string | null> {
  const password = process.env.APP_PASSWORD
  if (!password) return null

  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(AUTH_COOKIE_NAME))
  return Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('')
}

export async function isValidAuthToken(value: string | undefined): Promise<boolean> {
  const expected = await getAuthToken()
  return expected !== null && value === expected
}
