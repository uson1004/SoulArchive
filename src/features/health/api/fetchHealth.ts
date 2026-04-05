import type { HealthResponse } from '../model/types'
import { apiRequest } from '../../../lib/api'

export async function fetchHealth(): Promise<HealthResponse> {
  return apiRequest<HealthResponse>('/api/health')
}
