import type { HealthResponse } from '../model/types'

export async function fetchHealth(): Promise<HealthResponse> {
  await new Promise((resolve) => {
    setTimeout(resolve, 300)
  })

  return {
    status: 'ok',
    timestamp: new Date().toISOString(),
  }
}
