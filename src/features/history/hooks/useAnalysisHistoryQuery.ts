import { useQuery } from '@tanstack/react-query'
import { fetchAnalysisHistory } from '../api/fetchAnalysisHistory'

export function useAnalysisHistoryQuery(enabled = true) {
  return useQuery({
    queryKey: ['analyses'],
    queryFn: fetchAnalysisHistory,
    enabled,
  })
}
