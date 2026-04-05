import { apiRequest } from '../../../lib/api'
import type { AnalysisHistoryDetail } from '../model/types'

export function fetchAnalysisDetail(analysisId: string) {
  return apiRequest<AnalysisHistoryDetail>(`/api/analyses/${analysisId}`)
}
