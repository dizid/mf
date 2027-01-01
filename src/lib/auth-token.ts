// Value of the login cookie: "<expiry>.<signature>". The signature is an HMAC
// with AUTH_SECRET (a long random value), so the cookie can't be hand-made or
// used to guess the password, and it stops working after the expiry time.
// Changing APP_PASSWORD or AUTH_SECRET logs everyone out.
// Uses Web Crypto so it runs in the middleware (edge) and in Node.

export const AUTH_COOKIE_NAME = 'app_auth'
export const AUTH_MAX_AGE_SECONDS = 60 * 60 * 24 * 30 // 30 days

const encoder = new TextEncoder()

/** HMAC key from AUTH_SECRET, or null when login is not fully configured. */
async function getSigningKey(): Promise<CryptoKey | null> {
  const secret = process.env.AUTH_SECRET
  if (!secret || !process.env.APP_PASSWORD) return null
  return crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
    'verify',
  ])
}

const payload = (expiresAt: number) => encoder.encode(`${expiresAt}.${process.env.APP_PASSWORD}`)

/** A fresh cookie value, or null when APP_PASSWORD or AUTH_SECRET is missing. */
export async function createAuthToken(now = Date.now()): Promise<string | null> {
  const key = await getSigningKey()
  if (!key) return null

  const expiresAt = now + AUTH_MAX_AGE_SECONDS * 1000
  const signature = await crypto.subtle.sign('HMAC', key, payload(expiresAt))
  const hex = Array.from(new Uint8Array(signature), byte => byte.toString(16).padStart(2, '0')).join('')
  return `${expiresAt}.${hex}`
}

export async function isValidAuthToken(value: string | undefined): Promise<boolean> {
  const match = value?.match(/^(\d{1,16})\.([0-9a-f]{64})$/)
  if (!match) return false

  const expiresAt = Number(match[1])
  if (expiresAt <= Date.now()) return false

  const key = await getSigningKey()
  if (!key) return false

  const signature = Uint8Array.from(match[2].match(/../g)!, pair => parseInt(pair, 16))
  // verify() compares in constant time
  return crypto.subtle.verify('HMAC', key, signature, payload(expiresAt))
}
