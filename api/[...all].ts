import { loadProjectEnv } from '../server/lib/loadProjectEnv'

loadProjectEnv()

const { app } = await import('../server/index')

export default app
