import { requireEnv } from './env'
import type { SoulAnalysisResult } from '../types'

const GEMINI_ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent'

const ANALYSIS_PROMPT = [
  '당신은 대한민국 전생관리국의 분석 엔진이다.',
  '업로드된 사진을 실제로 관찰한 뒤, 보이는 특징을 근거로 전생 증명서와 사진 분석 결과를 한국어로 작성하라.',
  '얼굴, 표정, 착장, 분위기, 구도, 조명처럼 사진에서 직접 관찰 가능한 요소를 먼저 반영하라.',
  '확인할 수 없는 사실을 단정하지 말고, 사진 기반 해석이라는 점을 유지하라.',
  '반드시 JSON 객체만 반환하고 마크다운 코드펜스는 사용하지 마라.',
  '모든 필드는 반드시 채워라.',
  'JSON 스키마:',
  '{',
  '  "certificateId": "PL-2026-0000-X 형식 문자열",',
  '  "issueDate": "2026년 3월 19일 형식 문자열",',
  '  "soulName": "전생 이름",',
  '  "soulNameHanja": "한자 이름, 없으면 음차 표기",',
  '  "occupation": "전생 직업",',
  '  "era": "활동 시대",',
  '  "achievements": ["주요 업적 1", "주요 업적 2", "주요 업적 3"],',
  '  "traits": ["영혼 특질 1", "영혼 특질 2", "영혼 특질 3"],',
  '  "summary": "전생 해석 요약 2~3문장",',
  '  "confidenceNote": "사진 기반 해석임을 설명하는 짧은 메모",',
  '  "visualSummary": "사진에서 직접 보이는 인상과 분위기를 한 문단으로 설명",',
  '  "soulArchetype": "영혼 원형 한 줄",',
  '  "auraColor": "대표 오라 색상과 짧은 의미",',
  '  "keyObservations": ["사진에서 보이는 핵심 관찰 1", "핵심 관찰 2", "핵심 관찰 3"],',
  '  "interpretationNotes": ["관찰에서 도출한 해석 1", "해석 2", "해석 3"]',
  '}',
  '톤은 공식 문서처럼 진지하지만 약간은 신비롭게 유지하라.',
  '응답은 모두 한국어로 작성하라.',
].join(' ')

type AnalyzeRequest = {
  imageBase64: string
  mimeType: string
  imageUrl: string
}

export async function analyzeSoul(request: AnalyzeRequest): Promise<SoulAnalysisResult> {
  const response = await fetch(`${GEMINI_ENDPOINT}?key=${requireEnv('GEMINI_API_KEY')}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            {
              inlineData: {
                mimeType: request.mimeType || 'image/jpeg',
                data: request.imageBase64,
              },
            },
            {
              text: ANALYSIS_PROMPT,
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.9,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(parseGeminiError(errorText, response.status))
  }

  const data = (await response.json()) as GeminiResponse
  const text = extractTextResponse(data)

  if (!text) {
    throw new Error('Gemini returned no text response.')
  }

  const parsed = parseSoulAnalysis(text)

  return {
    ...parsed,
    imageUrl: request.imageUrl,
  }
}

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string
      }>
    }
  }>
}

function extractTextResponse(response: GeminiResponse): string | null {
  const parts = response.candidates?.[0]?.content?.parts ?? []
  const text = parts
    .map((part) => part.text?.trim())
    .filter((value): value is string => Boolean(value))
    .join('\n')

  return text || null
}

function parseSoulAnalysis(text: string) {
  const normalized = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
  const parsed = JSON.parse(normalized) as unknown

  if (!isSoulAnalysisResult(parsed)) {
    throw new Error('Gemini returned an unexpected JSON shape.')
  }

  return parsed
}

function parseGeminiError(errorText: string, status: number) {
  if (!errorText) {
    return `Gemini request failed with status ${status}`
  }

  try {
    const parsed = JSON.parse(errorText) as {
      error?: {
        message?: string
      }
    }

    return parsed.error?.message || `Gemini request failed with status ${status}`
  } catch {
    return errorText
  }
}

function isSoulAnalysisResult(value: unknown): value is Omit<SoulAnalysisResult, 'imageUrl'> {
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
