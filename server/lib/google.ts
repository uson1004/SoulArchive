import { OAuth2Client } from 'google-auth-library'
import { serverEnv } from './env'

const googleClient = new OAuth2Client(serverEnv.googleClientId)

export async function verifyGoogleCredential(credential: string) {
  const ticket = await googleClient.verifyIdToken({
    idToken: credential,
    audience: serverEnv.googleClientId,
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
