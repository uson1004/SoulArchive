import { useMutation, useQueryClient } from '@tanstack/react-query'
import { logout } from '../api/logout'

export function useLogoutMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      queryClient.setQueryData(['session'], {
        user: null,
        onboarding: null,
        usage: { limit: 3, usedToday: 0, remainingToday: 3 },
      })
    },
  })
}
