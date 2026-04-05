import { useQuery } from '@tanstack/react-query'
import { fetchAnalysisDetail } from '../api/fetchAnalysisDetail'

export function useAnalysisDetailQuery(analysisId: string | null) {
  return useQuery({
    queryKey: ['analysis-detail', analysisId],
    queryFn: () => fetchAnalysisDetail(analysisId ?? ''),
    enabled: Boolean(analysisId),
  })
}
