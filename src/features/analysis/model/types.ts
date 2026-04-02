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

export type AnalyzeSoulInput = {
  file: File
  imageUrl: string
}

type RawSoulAnalysisResult = Omit<SoulAnalysisResult, 'imageUrl'>

export function isRawSoulAnalysisResult(value: unknown): value is RawSoulAnalysisResult {
  if (!value || typeof value !== 'object') {
    return false
  }

  const candidate = value as Record<string, unknown>

  return (
    typeof candidate.certificateId === 'string' &&
    typeof candidate.issueDate === 'string' &&
    typeof candidate.soulName === 'string' &&
    typeof candidate.soulNameHanja === 'string' &&
    typeof candidate.occupation === 'string' &&
    typeof candidate.era === 'string' &&
    Array.isArray(candidate.achievements) &&
    candidate.achievements.every((item) => typeof item === 'string') &&
    Array.isArray(candidate.traits) &&
    candidate.traits.every((item) => typeof item === 'string') &&
    typeof candidate.summary === 'string' &&
    typeof candidate.confidenceNote === 'string' &&
    typeof candidate.visualSummary === 'string' &&
    typeof candidate.soulArchetype === 'string' &&
    typeof candidate.auraColor === 'string' &&
    Array.isArray(candidate.keyObservations) &&
    candidate.keyObservations.every((item) => typeof item === 'string') &&
    Array.isArray(candidate.interpretationNotes) &&
    candidate.interpretationNotes.every((item) => typeof item === 'string')
  )
}
