import cors from 'cors'
import express from 'express'
import cookieParser from 'cookie-parser'
import { analyzeSoul } from './lib/analysis'
import {
  ensureSchema,
  getAnalysisDetail,
  getSessionData,
  listAnalyses,
  pingDatabase,
  saveOnboarding,
  storeAnalysisWithDailyUsage,
  upsertGoogleUser,
} from './lib/db'
import { verifyGoogleCredential } from './lib/google'
import { getMissingRequiredEnvKeys, serverEnv, type RequiredKey } from './lib/env'
import {
  createSessionCookie,
  getSessionCookieName,
  getSessionCookieOptions,
  parseSessionCookie,
} from './lib/session'

export const app = express()

const localDevHostnames = new Set(['localhost', '127.0.0.1', '[::1]'])

function isAllowedOrigin(origin: string) {
  if (serverEnv.corsOrigins.includes(origin)) {
    return true
  }

  if (serverEnv.isProduction) {
    return false
  }

  try {
    const url = new URL(origin)
    return (url.protocol === 'http:' || url.protocol === 'https:') && localDevHostnames.has(url.hostname)
  } catch {
    return false
  }
}

if (serverEnv.trustProxy) {
  app.set('trust proxy', 1)
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || isAllowedOrigin(origin)) {
        callback(null, true)
        return
      }

      callback(new Error('Origin is not allowed by CORS'))
    },
    credentials: true,
  }),
)

app.use(express.json({ limit: '12mb' }))
app.use(cookieParser())

function respondIfMissingEnv(response: express.Response, keys: RequiredKey[]) {
  const missingKeys = getMissingRequiredEnvKeys(keys)

  if (!missingKeys.length) {
    return false
  }

  response.status(503).json({
    status: 'misconfigured',
    message: `Missing server environment variables: ${missingKeys.join(', ')}`,
    missingEnv: missingKeys,
  })

  return true
}

app.get('/api/health', async (_request, response) => {
  if (respondIfMissingEnv(response, ['DATABASE_URL'])) {
    return
  }

  try {
    await pingDatabase()
    response.json({ status: 'ok', timestamp: new Date().toISOString() })
  } catch {
    response.status(503).json({ status: 'degraded', timestamp: new Date().toISOString() })
  }
})

app.get('/api/config/public', (_request, response) => {
  const googleClientId =
    process.env.VITE_GOOGLE_CLIENT_ID?.trim() || process.env.GOOGLE_CLIENT_ID?.trim() || null

  response.json({ googleClientId })
})

app.get('/api/session', async (request, response) => {
  if (respondIfMissingEnv(response, ['DATABASE_URL', 'SESSION_SECRET'])) {
    return
  }

  const session = parseSessionCookie(request.cookies[getSessionCookieName()])

  if (!session) {
    response.json({
      user: null,
      onboarding: null,
      usage: { limit: 3, usedToday: 0, remainingToday: 3 },
    })
    return
  }

  response.json(await getSessionData(session.userId))
})

app.post('/api/auth/google', async (request, response) => {
  if (respondIfMissingEnv(response, ['DATABASE_URL', 'GOOGLE_CLIENT_ID', 'SESSION_SECRET'])) {
    return
  }

  try {
    const credential = String(request.body?.credential ?? '').trim()

    if (!credential) {
      response.status(400).json({ message: 'Google credential is missing.' })
      return
    }

    const googleUser = await verifyGoogleCredential(credential)
    const user = await upsertGoogleUser(googleUser)
    const token = createSessionCookie(user.id)

    response.cookie(getSessionCookieName(), token, getSessionCookieOptions())
    response.json(await getSessionData(user.id))
  } catch (error) {
    response.status(401).json({
      message: error instanceof Error ? error.message : 'Google login failed.',
    })
  }
})

app.post('/api/auth/logout', (_request, response) => {
  response.clearCookie(getSessionCookieName(), getSessionCookieOptions())
  response.status(204).end()
})

app.post('/api/onboarding', async (request, response) => {
  if (respondIfMissingEnv(response, ['DATABASE_URL', 'SESSION_SECRET'])) {
    return
  }

  const session = parseSessionCookie(request.cookies[getSessionCookieName()])

  if (!session) {
    response.status(401).json({ message: '로그인이 필요합니다.' })
    return
  }

  const displayName = String(request.body?.displayName ?? '').trim()
  const analysisFocus = String(request.body?.analysisFocus ?? '').trim()
  const birthYearValue = request.body?.birthYear
  const birthYear = typeof birthYearValue === 'number' ? birthYearValue : Number(birthYearValue)

  if (displayName.length < 2 || analysisFocus.length < 4) {
    response.status(400).json({ message: '온보딩 정보를 다시 확인해 주세요.' })
    return
  }

  if (!Number.isFinite(birthYear) || birthYear < 1900 || birthYear > new Date().getFullYear()) {
    response.status(400).json({ message: '출생 연도를 올바르게 입력해 주세요.' })
    return
  }

  response.json(
    await saveOnboarding(session.userId, {
      displayName,
      analysisFocus,
      birthYear,
    }),
  )
})

app.post('/api/analyze', async (request, response) => {
  if (respondIfMissingEnv(response, ['DATABASE_URL', 'SESSION_SECRET', 'GEMINI_API_KEY'])) {
    return
  }

  const session = parseSessionCookie(request.cookies[getSessionCookieName()])

  if (!session) {
    response.status(401).json({ message: '로그인 후 이용해 주세요.' })
    return
  }

  const sessionData = await getSessionData(session.userId)

  if (!sessionData.onboarding) {
    response.status(403).json({ message: '온보딩을 먼저 완료해 주세요.' })
    return
  }

  if (sessionData.usage.remainingToday <= 0) {
    response.status(429).json({ message: '하루 전생 체험 횟수(3회)를 모두 사용했습니다.' })
    return
  }

  const imageBase64 = String(request.body?.imageBase64 ?? '').trim()
  const imageUrl = String(request.body?.imageUrl ?? '').trim()
  const mimeType = String(request.body?.mimeType ?? 'image/jpeg').trim()

  if (!imageBase64 || !imageUrl) {
    response.status(400).json({ message: '분석에 필요한 이미지 정보가 누락되었습니다.' })
    return
  }

  try {
    const result = await analyzeSoul({ imageBase64, imageUrl, mimeType })
    const storedAnalysisId = await storeAnalysisWithDailyUsage(session.userId, result)

    if (!storedAnalysisId) {
      response.status(429).json({ message: '하루 전생 체험 횟수(3회)를 모두 사용했습니다.' })
      return
    }

    response.json(result)
  } catch (error) {
    response.status(500).json({
      message: error instanceof Error ? error.message : '분석 요청 처리 중 오류가 발생했습니다.',
    })
  }
})

app.get('/api/analyses', async (request, response) => {
  if (respondIfMissingEnv(response, ['DATABASE_URL', 'SESSION_SECRET'])) {
    return
  }

  const session = parseSessionCookie(request.cookies[getSessionCookieName()])

  if (!session) {
    response.status(401).json({ message: '로그인 후 이용해 주세요.' })
    return
  }

  response.json(await listAnalyses(session.userId))
})

app.get('/api/analyses/:analysisId', async (request, response) => {
  if (respondIfMissingEnv(response, ['DATABASE_URL', 'SESSION_SECRET'])) {
    return
  }

  const session = parseSessionCookie(request.cookies[getSessionCookieName()])

  if (!session) {
    response.status(401).json({ message: '로그인 후 이용해 주세요.' })
    return
  }

  const detail = await getAnalysisDetail(session.userId, request.params.analysisId)

  if (!detail) {
    response.status(404).json({ message: '분석 이력을 찾을 수 없습니다.' })
    return
  }

  response.json(detail)
})

export async function startServer() {
  const missingDatabaseEnv = getMissingRequiredEnvKeys(['DATABASE_URL'])

  if (!missingDatabaseEnv.length) {
    try {
      await ensureSchema()
    } catch (error) {
      console.error('Failed to initialize database schema.', error)
    }
  } else {
    console.warn(`Skipping database initialization. Missing env: ${missingDatabaseEnv.join(', ')}`)
  }

  app.listen(serverEnv.port, () => {
    console.log(`SoulArchive API listening on http://localhost:${serverEnv.port}`)
  })
}

const isServerlessRuntime = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME)

if (!isServerlessRuntime) {
  void startServer()
}
