// Loopback-only test runner. Not selected by npm dev/build or by the Render build.
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import {brandingHttpFixture} from './tests/harness/brandingHttpFixture'
import { fileURLToPath } from 'node:url'
const root = fileURLToPath(new URL('.', import.meta.url))
export default defineConfig({
  root: root + 'tests/harness',
  publicDir: root + 'public',
  plugins: [react(),...(process.env.BT_BRANDING_SYNTHETIC_HTTP==='true'?[{name:'branding-synthetic-loopback-http',configureServer(server:import('vite').ViteDevServer){server.middlewares.use(brandingHttpFixture())}}]:[])],
  resolve: { alias: { '#test-records': root + 'tests/fixtures/records.ts' } },
  server: { host: '127.0.0.1', fs: { allow: [root] } }
})
