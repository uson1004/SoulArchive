import { apiRequest } from '../../../lib/api'
import type { SessionResponse } from '../model/types'

export function loginWithGoogle(credential: string) {
  return apiRequest<SessionResponse>('/api/auth/google', {
    method: 'POST',
    body: JSON.stringify({ credential }),
  })
}
