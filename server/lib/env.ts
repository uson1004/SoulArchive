import { getLoadedEnvFiles } from './loadProjectEnv'

export type RequiredKey = 'DATABASE_URL' | 'GOOGLE_CLIENT_ID' | 'GEMINI_API_KEY' | 'SESSION_SECRET'

const defaultClientOrigins = ['http://localhost:5173', 'http://localhost:4173']
const configuredClientOrigin = process.env.CLIENT_ORIGIN?.trim()
const envAliases: Record<RequiredKey, string[]> = {
  DATABASE_URL: [],
  GOOGLE_CLIENT_ID: ['VITE_GOOGLE_CLIENT_ID'],
  GEMINI_API_KEY: ['VITE_GEMINI_API_KEY'],
  SESSION_SECRET: [],
}
const requiredServerEnvKeys: RequiredKey[] = [
  'DATABASE_URL',
  'GOOGLE_CLIENT_ID',
  'GEMINI_API_KEY',
  'SESSION_SECRET',
]

function readOptionalListEnv(name: string, fallback: string[]) {
  const rawValue = process.env[name]?.trim()

  if (!rawValue) {
    return fallback
  }

  return rawValue
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

function readRequiredEnv(name: RequiredKey) {
  const candidateKeys = [name, ...envAliases[name]]

  for (const key of candidateKeys) {
    const value = process.env[key]?.trim()

    if (value) {
      return value
    }
  }

  const loadedFiles = getLoadedEnvFiles()
  const filesHint = loadedFiles.length
    ? ` Loaded env files: ${loadedFiles.join(', ')}.`
    : ' No env files were found.'
  const aliasHint = envAliases[name].length
    ? ` Also checked aliases: ${envAliases[name].join(', ')}.`
    : ''

  throw new Error(
    `${name} is missing. Add it to .env before starting the API server.${aliasHint}${filesHint}`,
  )
}

function readConfiguredEnv(name: RequiredKey) {
  const candidateKeys = [name, ...envAliases[name]]

  for (const key of candidateKeys) {
    const value = process.env[key]?.trim()

    if (value) {
      return value
    }
  }

  return null
}

export function getMissingRequiredEnvKeys(keys: RequiredKey[] = requiredServerEnvKeys) {
  return keys.filter((key) => !readConfiguredEnv(key))
}

export function hasRequiredEnv(keys: RequiredKey[] = requiredServerEnvKeys) {
  return getMissingRequiredEnvKeys(keys).length === 0
}

export function requireEnv(name: RequiredKey) {
  return readRequiredEnv(name)
}

export const serverEnv = {
  port: Number(process.env.PORT ?? 3000),
  clientOrigin: configuredClientOrigin || defaultClientOrigins[0],
  corsOrigins: readOptionalListEnv(
    'CORS_ORIGINS',
    configuredClientOrigin ? [configuredClientOrigin] : defaultClientOrigins,
  ),
  cookieDomain: process.env.COOKIE_DOMAIN?.trim() || undefined,
  trustProxy: process.env.TRUST_PROXY === 'true',
  isProduction: process.env.NODE_ENV === 'production',
}
