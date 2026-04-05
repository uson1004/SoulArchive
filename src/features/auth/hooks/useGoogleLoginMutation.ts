import { useMutation, useQueryClient } from '@tanstack/react-query'
import { loginWithGoogle } from '../api/loginWithGoogle'

export function useGoogleLoginMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: loginWithGoogle,
    onSuccess: (session) => {
      queryClient.setQueryData(['session'], session)
    },
  })
}
