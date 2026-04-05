import { useQuery } from '@tanstack/react-query'
import { fetchSession } from '../api/fetchSession'

export function useSessionQuery() {
  return useQuery({
    queryKey: ['session'],
    queryFn: fetchSession,
  })
}
