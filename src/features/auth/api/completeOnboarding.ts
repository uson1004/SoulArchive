import { apiRequest } from '../../../lib/api'
import type { OnboardingInput, SessionResponse } from '../model/types'

export function completeOnboarding(input: OnboardingInput) {
  return apiRequest<SessionResponse>('/api/onboarding', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}
