import { loadProjectEnv } from './lib/loadProjectEnv'

const runtimeEnv = process.argv[2]?.trim()

if (runtimeEnv && !process.env.NODE_ENV) {
  process.env.NODE_ENV = runtimeEnv
}

loadProjectEnv()

await import('./index')
