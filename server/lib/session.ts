import { createHmac, timingSafeEqual } from 'node:crypto'
import { requireEnv, serverEnv } from './env'

type SessionTokenPayload = {
  userId: string
  expiresAt: number
}

const SESSION_COOKIE_NAME = 'soularchive_session'
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7

export function createSessionCookie(userId: string) {
  const payload: SessionTokenPayload = {
    userId,
    expiresAt: Date.now() + SESSION_TTL_MS,
  }

  const encodedPayload = encode(JSON.stringify(payload))
  const signature = sign(encodedPayload)

  return `${encodedPayload}.${signature}`
}

export function parseSessionCookie(token: string | undefined) {
  if (!token) {
    return null
  }

  const [encodedPayload, signature] = token.split('.')

  if (!encodedPayload || !signature) {
    return null
  }

  const expectedSignature = sign(encodedPayload)
  const signatureBuffer = Buffer.from(signature)
  const expectedBuffer = Buffer.from(expectedSignature)

  if (signatureBuffer.length !== expectedBuffer.length) {
    return null
  }

  if (!timingSafeEqual(signatureBuffer, expectedBuffer)) {
    return null
  }

  const parsed = JSON.parse(decode(encodedPayload)) as SessionTokenPayload

  if (parsed.expiresAt <= Date.now()) {
    return null
  }

  return parsed
}

export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: serverEnv.isProduction ? ('none' as const) : ('lax' as const),
    secure: serverEnv.isProduction,
    maxAge: SESSION_TTL_MS,
    path: '/',
    domain: serverEnv.cookieDomain,
  }
}

export function getSessionCookieName() {
  return SESSION_COOKIE_NAME
}

function sign(value: string) {
  return createHmac('sha256', requireEnv('SESSION_SECRET')).update(value).digest('base64url')
}

function encode(value: string) {
  return Buffer.from(value).toString('base64url')
}

function decode(value: string) {
  return Buffer.from(value, 'base64url').toString('utf8')
}
