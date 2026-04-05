import { apiRequest } from '../../../lib/api'

export function logout() {
  return apiRequest<void>('/api/auth/logout', {
    method: 'POST',
  })
}
