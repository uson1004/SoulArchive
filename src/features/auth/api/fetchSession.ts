import { apiRequest } from '../../../lib/api'
import type { SessionResponse } from '../model/types'

export function fetchSession() {
  return apiRequest<SessionResponse>('/api/session')
}
