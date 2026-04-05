export type SoulAnalysisResult = {
  certificateId: string
  issueDate: string
  soulName: string
  soulNameHanja: string
  occupation: string
  era: string
  achievements: string[]
  traits: string[]
  summary: string
  confidenceNote: string
  visualSummary: string
  soulArchetype: string
  auraColor: string
  keyObservations: string[]
  interpretationNotes: string[]
  imageUrl: string
}

export type SessionUser = {
  id: string
  email: string
  name: string
  avatarUrl: string | null
}

export type OnboardingProfile = {
  displayName: string
  birthYear: number | null
  analysisFocus: string
  completedAt: string
}

export type SessionPayload = {
  user: SessionUser | null
  onboarding: OnboardingProfile | null
  usage: {
    limit: number
    usedToday: number
    remainingToday: number
  }
}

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
