import type { SoulAnalysisResult } from '../../analysis/model/types'

export type AnalysisHistoryItem = {
  id: string
  certificateId: string
  soulName: string
  summary: string
  occupation: string
  era: string
  imageUrl: string
  createdAt: string
}

export type AnalysisHistoryDetail = {
  id: string
  createdAt: string
  result: SoulAnalysisResult
}
