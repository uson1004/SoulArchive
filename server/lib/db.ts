import { randomUUID } from 'node:crypto'
import { neon } from '@neondatabase/serverless'
import { requireEnv } from './env'
import type {
  AnalysisHistoryDetail,
  AnalysisHistoryItem,
  OnboardingProfile,
  SessionPayload,
  SessionUser,
  SoulAnalysisResult,
} from '../types'

let sqlClient: ReturnType<typeof neon> | null = null

function getSqlClient() {
  if (!sqlClient) {
    sqlClient = neon(requireEnv('DATABASE_URL'))
  }

  return sqlClient
}

function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  return getSqlClient()(strings, ...values)
}

export async function ensureSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      google_sub TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      avatar_url TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS user_onboarding (
      user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
      display_name TEXT NOT NULL,
      birth_year INTEGER,
      analysis_focus TEXT NOT NULL,
      completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS daily_usage (
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      usage_date DATE NOT NULL DEFAULT CURRENT_DATE,
      analysis_count INTEGER NOT NULL DEFAULT 0,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (user_id, usage_date)
    )
  `

  await sql`
    CREATE TABLE IF NOT EXISTS soul_analyses (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      certificate_id TEXT NOT NULL,
      issue_date TEXT,
      soul_name TEXT NOT NULL,
      soul_name_hanja TEXT,
      occupation TEXT,
      era TEXT,
      summary TEXT NOT NULL,
      confidence_note TEXT,
      visual_summary TEXT,
      soul_archetype TEXT,
      aura_color TEXT,
      image_url TEXT,
      result_json JSONB,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `

  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS issue_date TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS soul_name_hanja TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS occupation TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS era TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS confidence_note TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS visual_summary TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS soul_archetype TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS aura_color TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS image_url TEXT`
  await sql`ALTER TABLE soul_analyses ADD COLUMN IF NOT EXISTS result_json JSONB`
}

type UpsertGoogleUserInput = {
  googleSub: string
  email: string
  name: string
  avatarUrl: string | null
}

export async function upsertGoogleUser(input: UpsertGoogleUserInput): Promise<SessionUser> {
  const rows = (await sql`
    INSERT INTO users (id, google_sub, email, name, avatar_url)
    VALUES (${randomUUID()}, ${input.googleSub}, ${input.email}, ${input.name}, ${input.avatarUrl})
    ON CONFLICT (google_sub)
    DO UPDATE SET
      email = EXCLUDED.email,
      name = EXCLUDED.name,
      avatar_url = EXCLUDED.avatar_url,
      updated_at = NOW()
    RETURNING id, email, name, avatar_url AS "avatarUrl"
  `) as SessionUser[]

  const user = rows[0]

  if (!user) {
    throw new Error('Failed to upsert Google user.')
  }

  return user
}

export async function getSessionData(userId: string): Promise<SessionPayload> {
  const users = (await sql`
    SELECT id, email, name, avatar_url AS "avatarUrl"
    FROM users
    WHERE id = ${userId}
    LIMIT 1
  `) as SessionUser[]

  const user = users[0] ?? null

  if (!user) {
    return emptySession()
  }

  const onboardingRows = (await sql`
    SELECT
      display_name AS "displayName",
      birth_year AS "birthYear",
      analysis_focus AS "analysisFocus",
      completed_at AS "completedAt"
    FROM user_onboarding
    WHERE user_id = ${userId}
    LIMIT 1
  `) as OnboardingProfile[]

  const usageRows = (await sql`
    SELECT analysis_count AS "analysisCount"
    FROM daily_usage
    WHERE user_id = ${userId} AND usage_date = CURRENT_DATE
    LIMIT 1
  `) as Array<{ analysisCount: number }>

  const usedToday = usageRows[0]?.analysisCount ?? 0

  return {
    user,
    onboarding: onboardingRows[0] ?? null,
    usage: {
      limit: 3,
      usedToday,
      remainingToday: Math.max(3 - usedToday, 0),
    },
  }
}

export async function saveOnboarding(
  userId: string,
  input: { displayName: string; birthYear: number | null; analysisFocus: string },
) {
  await sql`
    INSERT INTO user_onboarding (user_id, display_name, birth_year, analysis_focus)
    VALUES (${userId}, ${input.displayName}, ${input.birthYear}, ${input.analysisFocus})
    ON CONFLICT (user_id)
    DO UPDATE SET
      display_name = EXCLUDED.display_name,
      birth_year = EXCLUDED.birth_year,
      analysis_focus = EXCLUDED.analysis_focus,
      updated_at = NOW(),
      completed_at = NOW()
  `

  return getSessionData(userId)
}

export async function storeAnalysis(userId: string, result: SoulAnalysisResult) {
  const serialized = JSON.stringify(result)

  await sql`
    INSERT INTO soul_analyses (
      id,
      user_id,
      certificate_id,
      issue_date,
      soul_name,
      soul_name_hanja,
      occupation,
      era,
      summary,
      confidence_note,
      visual_summary,
      soul_archetype,
      aura_color,
      image_url,
      result_json
    )
    VALUES (
      ${randomUUID()},
      ${userId},
      ${result.certificateId},
      ${result.issueDate},
      ${result.soulName},
      ${result.soulNameHanja},
      ${result.occupation},
      ${result.era},
      ${result.summary},
      ${result.confidenceNote},
      ${result.visualSummary},
      ${result.soulArchetype},
      ${result.auraColor},
      ${result.imageUrl},
      CAST(${serialized} AS JSONB)
    )
  `
}

export async function storeAnalysisWithDailyUsage(userId: string, result: SoulAnalysisResult) {
  const serialized = JSON.stringify(result)

  const rows = (await sql`
    WITH usage_update AS (
      INSERT INTO daily_usage (user_id, usage_date, analysis_count)
      VALUES (${userId}, CURRENT_DATE, 1)
      ON CONFLICT (user_id, usage_date)
      DO UPDATE SET
        analysis_count = daily_usage.analysis_count + 1,
        updated_at = NOW()
      WHERE daily_usage.analysis_count < 3
      RETURNING user_id
    )
    INSERT INTO soul_analyses (
      id,
      user_id,
      certificate_id,
      issue_date,
      soul_name,
      soul_name_hanja,
      occupation,
      era,
      summary,
      confidence_note,
      visual_summary,
      soul_archetype,
      aura_color,
      image_url,
      result_json
    )
    SELECT
      ${randomUUID()},
      ${userId},
      ${result.certificateId},
      ${result.issueDate},
      ${result.soulName},
      ${result.soulNameHanja},
      ${result.occupation},
      ${result.era},
      ${result.summary},
      ${result.confidenceNote},
      ${result.visualSummary},
      ${result.soulArchetype},
      ${result.auraColor},
      ${result.imageUrl},
      CAST(${serialized} AS JSONB)
    FROM usage_update
    RETURNING id
  `) as Array<{ id: string }>

  return rows[0]?.id ?? null
}

export async function listAnalyses(userId: string): Promise<AnalysisHistoryItem[]> {
  return (await sql`
    SELECT
      id,
      certificate_id AS "certificateId",
      soul_name AS "soulName",
      summary,
      COALESCE(occupation, '') AS occupation,
      COALESCE(era, '') AS era,
      COALESCE(image_url, '') AS "imageUrl",
      created_at AS "createdAt"
    FROM soul_analyses
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `) as AnalysisHistoryItem[]
}

export async function getAnalysisDetail(
  userId: string,
  analysisId: string,
): Promise<AnalysisHistoryDetail | null> {
  const rows = (await sql`
    SELECT
      id,
      created_at AS "createdAt",
      result_json AS result
    FROM soul_analyses
    WHERE user_id = ${userId} AND id = ${analysisId}
    LIMIT 1
  `) as Array<{ id: string; createdAt: string; result: SoulAnalysisResult | null }>

  const row = rows[0]

  if (!row?.result) {
    return null
  }

  return {
    id: row.id,
    createdAt: row.createdAt,
    result: row.result,
  }
}

export async function pingDatabase() {
  await sql`SELECT 1`
}

function emptySession(): SessionPayload {
  return {
    user: null,
    onboarding: null,
    usage: {
      limit: 3,
      usedToday: 0,
      remainingToday: 3,
    },
  }
}
