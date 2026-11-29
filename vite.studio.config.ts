/** Offline Studio build: reuse existing loopback harness, never the production config. */
import {mergeConfig} from 'vite'
import harness from './vite.harness.config.ts'
import {visualBoundaries} from './scripts/architecture/boundaries.ts'
import {resolve} from 'node:path'
export default mergeConfig(harness,{plugins:[visualBoundaries(true)],build:{rollupOptions:{input:resolve('tests/harness/design-studio.html')},manifest:true}})
