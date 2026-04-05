import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const serverLibDir = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(serverLibDir, '..', '..')
const loadedEnvFiles: string[] = []

export function getLoadedEnvFiles() {
  return [...loadedEnvFiles]
}

export function loadProjectEnv() {
  loadedEnvFiles.length = 0

  const envPath = resolve(projectRoot, '.env')

  if (!existsSync(envPath)) {
    return
  }

  process.loadEnvFile(envPath)
  loadedEnvFiles.push('.env')
}
