import { useMutation, useQueryClient } from '@tanstack/react-query'
import { completeOnboarding } from '../api/completeOnboarding'

export function useCompleteOnboardingMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: completeOnboarding,
    onSuccess: (session) => {
      queryClient.setQueryData(['session'], session)
    },
  })
}
