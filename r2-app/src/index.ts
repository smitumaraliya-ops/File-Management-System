import { Hono } from 'hono'
import files from './routes/files'
import { serve } from 'bun'
import 'dotenv/config'

const app = new Hono()

app.route('/files', files)

app.get('/', (c) => {
  return c.text('Hono + Bun + Cloudflare R2 API 🚀')
})

serve({
  fetch: app.fetch,
  port: 8787,   // ✅ SET PORT HERE
})

console.log('🚀 Backend running on http://localhost:8787')

export default app
