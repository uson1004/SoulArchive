import { useMutation } from '@tanstack/react-query'
import { analyzeSoul } from '../api/analyzeSoul'

export function useAnalyzeSoulMutation() {
  return useMutation({
    mutationFn: analyzeSoul,
  })
}
