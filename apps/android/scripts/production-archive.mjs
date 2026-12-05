import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, symlinkSync, writeFileSync} from 'node:fs'
import path from 'node:path'

const [mode, productPath, stagePath, candidate, archivePath] = process.argv.slice(2)
const sources = JSON.parse(readFileSync(new URL('./production-build-files.json', import.meta.url)))
const projectId = '1c0e1527-edfe-47c4-a176-23907fb492bb'
const profileName = 'production-apk'
const android = 'apps/android'
const sha = bytes => createHash('sha256').update(bytes).digest('hex')
const json = data => Buffer.from(JSON.stringify(data, null, 2) + '\n')
function requireThat(condition, message) {
  if (!condition) throw Error(message)
}
function isInside(root, target) {
  const relative = path.relative(root, target)
  return !relative || (!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative))
}
function samePath(left, right) {
  return path.relative(realpathSync(left), realpathSync(right)) === ''
}

requireThat(productPath && stagePath && (mode === 'preparar' || (mode === 'verificar' && archivePath)),
  'Uso: node Archivo-EAS.mjs preparar <producto> <staging> <commit> | verificar <producto> <staging> <commit> <archivo-inspeccionado>')
for (const name of ['GIT_DIR', 'GIT_WORK_TREE', 'GIT_INDEX_FILE', 'GIT_COMMON_DIR', 'GIT_OBJECT_DIRECTORY']) {
  requireThat(!process.env[name], `Usar una consola sin ${name}`)
}
const product = realpathSync(productPath)
const stage = path.resolve(stagePath)
requireThat(!isInside(product, stage) && !isInside(stage, product), 'Staging debe ser independiente de producto')
const git = (...args) => execFileSync('git', ['-C', product, ...args])
requireThat(/^[a-f0-9]{40}$/.test(candidate) && git('rev-parse', 'HEAD').toString().trim() === candidate, 'HEAD de producto distinto')
requireThat(git('status', '--porcelain', '--untracked-files=no').toString().trim() === '',
  'Producto con modificaciones rastreadas')

const payload = new Map()
const secretPattern = /-----BEGIN [A-Z0-9 ]*(?:PRIVATE KEY|PGP PRIVATE KEY BLOCK)-----|\b(?:sb_secret_|re_[A-Za-z0-9]{10}|gh[pousr]_|github_pat_|AKIA[A-Z0-9]{16}|npm_[A-Za-z0-9]{10})[A-Za-z0-9_-]*|\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+|\bpostgres(?:ql)?:\/\/[^\s]+:[^\s]+@/i
for (const file of sources) {
  requireThat(/^(?:apps\/android|src|server)\/[a-zA-Z0-9_.\/-]+$/.test(file) &&
    !file.split('/').some(part => part === '..' || part === '.' || part === '') &&
    !payload.has(file), 'Ruta no autorizada')
  const blob = /^100644 blob ([0-9a-f]{40})\t/.exec(git('ls-tree', 'HEAD', '--', file).toString())?.[1]
  requireThat(blob, 'Fuente fuera del candidato')
  const data = git('cat-file', 'blob', blob)
  if (!/\.(png|webp)$/i.test(file)) requireThat(!secretPattern.test(data.toString()), 'Patron sensible en ' + file)
  payload.set(file, data)
}
requireThat(process.env.BT_ANDROID_CONFIRMED_EAS_PROJECT === projectId,
  'Confirmar en custodia el proyecto EAS existente para cl.bytetorque.app')
const easPath = android + '/eas.json'
const eas = JSON.parse(payload.get(easPath))
const profile = eas.build[profileName]
requireThat(profile.distribution === 'internal' && profile.android.buildType === 'apk' &&
  profile.env.BT_ANDROID_PRODUCTION === '1' && profile.credentialsSource === 'remote' &&
  profile.environment === 'production', 'Perfil original inesperado')
const app = JSON.parse(payload.get(android + '/app.json'))
requireThat(app.expo.slug === 'bytetorque-android', 'Identidad Expo inesperada')
const { productionKey } = await import('../connected/productionBinding.js')
const key = process.env.EXPO_PUBLIC_BT_ANDROID_PRODUCTION_PUBLISHABLE_KEY
requireThat(productionKey(key) && !process.env.BT_ANDROID_PHYSICAL_QA &&
  !Object.keys(process.env).some(name =>
    /^EXPO_PUBLIC_BT_ANDROID_(?!PRODUCTION_PUBLISHABLE_KEY$)/.test(name) && process.env[name]),
  'Configuracion productiva ausente o mezclada con QA')
eas.build = {[profileName]: {
  ...profile,
  env: {...profile.env, EXPO_PUBLIC_BT_ANDROID_PRODUCTION_PUBLISHABLE_KEY: key},
}}
payload.set(easPath, json(eas))
payload.set('.easignore', Buffer.from('.git\nnode_modules\n'))

const productModules = path.join(product, android, 'node_modules')
const stageModules = path.join(stage, android, 'node_modules')
const font = JSON.parse(readFileSync(path.join(productModules, 'expo-font/package.json')))
requireThat(font.version === '57.0.4', 'Reusar las dependencias corregidas de expo-font 57.0.4')
const packages = JSON.parse(readFileSync(path.join(productModules, 'expo/package.json')))
requireThat(packages.version === JSON.parse(payload.get(android + '/package-lock.json')).packages['node_modules/expo'].version,
  'Expo instalado en producto no coincide con lockfile')

function checkDirectory(root, allowLinkedModules = false, prefix = '', seen = new Set()) {
  for (const entry of readdirSync(path.join(root, prefix), {withFileTypes: true})) {
    const name = prefix ? prefix + '/' + entry.name : entry.name
    const full = path.join(root, name)
    if (allowLinkedModules && name === android + '/node_modules') {
      requireThat(lstatSync(full).isSymbolicLink() && samePath(full, productModules),
        'node_modules de staging debe enlazar al instalado en producto')
    } else if (entry.isDirectory()) {
      requireThat([...payload.keys()].some(file => file.startsWith(name + '/')), `Directorio fuera de lista: ${name}`)
      checkDirectory(root, allowLinkedModules, name, seen)
    } else {
      requireThat(entry.isFile() && payload.has(name), `Archivo fuera de lista: ${name}`)
      requireThat(sha(readFileSync(full)) === sha(payload.get(name)), `Bytes distintos: ${name}`)
      seen.add(name)
    }
  }
  if (!prefix) requireThat(seen.size === payload.size, 'Faltan archivos permitidos')
}

if (mode === 'preparar') {
  mkdirSync(stage)
  for (const [name, data] of payload) {
    const target = path.join(stage, name)
    mkdirSync(path.dirname(target), {recursive:true})
    writeFileSync(target, data, {flag:'wx'})
  }
  symlinkSync(productModules, stageModules, process.platform === 'win32' ? 'junction' : 'dir')
  checkDirectory(stage, true)
  console.log(`STAGING PASS: ${payload.size} archivos fijados`)
} else {
  const archive = realpathSync(archivePath)
  requireThat(!isInside(product, archive) && !isInside(stage, archive) && !isInside(archive, stage),
    'El archivo inspeccionado debe quedar fuera de producto y staging')
  requireThat(lstatSync(stage).isDirectory() && !lstatSync(stage).isSymbolicLink(), 'Staging invalido')
  checkDirectory(stage, true)
  checkDirectory(archive)
  const inventory = [...payload.entries()].sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0)
    .map(([name, data]) => `${sha(data)}  ${name}`).join('\n') + '\n'
  writeFileSync(archive + '.sha256', inventory)
  console.log(`EAS_ARCHIVE_READY: PASS ${payload.size}/${payload.size}`)
  console.log(`INVENTORY_SHA256: ${sha(inventory)}`)
}
