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

export type SessionResponse = {
  user: SessionUser | null
  onboarding: OnboardingProfile | null
  usage: {
    limit: number
    usedToday: number
    remainingToday: number
  }
}

export type OnboardingInput = {
  displayName: string
  birthYear: number
  analysisFocus: string
}
