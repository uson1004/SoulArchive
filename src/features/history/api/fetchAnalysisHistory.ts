import { apiRequest } from '../../../lib/api'
import type { AnalysisHistoryItem } from '../model/types'

export function fetchAnalysisHistory() {
  return apiRequest<AnalysisHistoryItem[]>('/api/analyses')
}
