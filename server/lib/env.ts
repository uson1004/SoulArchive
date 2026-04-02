const requiredKeys = ['DATABASE_URL', 'GOOGLE_CLIENT_ID', 'GEMINI_API_KEY', 'SESSION_SECRET'] as const

type RequiredKey = (typeof requiredKeys)[number]

function readRequiredEnv(name: RequiredKey) {
  const value = process.env[name]?.trim()

  if (!value) {
    throw new Error(`${name} is missing. Add it to your .env file before starting the API server.`)
  }

  return value
}

export const serverEnv = {
  databaseUrl: readRequiredEnv('DATABASE_URL'),
  googleClientId: readRequiredEnv('GOOGLE_CLIENT_ID'),
  geminiApiKey: readRequiredEnv('GEMINI_API_KEY'),
  sessionSecret: readRequiredEnv('SESSION_SECRET'),
  port: Number(process.env.PORT ?? 3000),
  clientOrigin: process.env.CLIENT_ORIGIN?.trim() || 'http://localhost:5173',
}
