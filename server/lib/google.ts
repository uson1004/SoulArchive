import { OAuth2Client } from 'google-auth-library'
import { requireEnv } from './env'

let googleClient: OAuth2Client | null = null

function getConfiguredGoogleAudiences() {
  const audiences = [process.env.GOOGLE_CLIENT_ID?.trim(), process.env.VITE_GOOGLE_CLIENT_ID?.trim()].filter(
    (value): value is string => Boolean(value),
  )

  if (audiences.length) {
    return [...new Set(audiences)]
  }

  return [requireEnv('GOOGLE_CLIENT_ID')]
}

function getGoogleClient() {
  if (!googleClient) {
    googleClient = new OAuth2Client()
  }

  return googleClient
}

export async function verifyGoogleCredential(credential: string) {
  const audiences = getConfiguredGoogleAudiences()
  const ticket = await getGoogleClient().verifyIdToken({
    idToken: credential,
    audience: audiences,
  })

  const payload = ticket.getPayload()

  if (!payload?.sub || !payload.email || !payload.name) {
    throw new Error('Google account information is incomplete.')
  }

  return {
    googleSub: payload.sub,
    email: payload.email,
    name: payload.name,
    avatarUrl: payload.picture ?? null,
  }
}
