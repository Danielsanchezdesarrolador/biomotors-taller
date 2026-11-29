import imported from '@pdf-lib/upng'
// CJS package exposes exports.default in Node ESM; Vite/Deno may unwrap it.
// Normalize the module boundary once instead of relying on bundler interop.
const value=imported as typeof imported&{default?:typeof imported}
const codec=typeof value.decode==='function'?value:value.default
if(!codec||typeof codec.decode!=='function'||typeof codec.encode!=='function')throw Error('BR_PNG_RUNTIME_UNAVAILABLE')
const verified:typeof imported=codec
export default verified
