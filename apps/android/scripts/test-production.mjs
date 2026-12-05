import assert from 'node:assert/strict'
import { test } from 'node:test'
import { readFileSync } from 'node:fs'
import configure from '../app.config.js'
import { productionOrigin, productionKey } from '../connected/productionBinding.js'
import { productionFetch } from '../connected/productionFetch.ts'

const base = JSON.parse(readFileSync(new URL('../app.json', import.meta.url))).expo
const key = 'sb_publishable_localBundleFixture135'
const keyName = 'EXPO_PUBLIC_BT_ANDROID_PRODUCTION_PUBLISHABLE_KEY'
function isolatedEnv(values, run) {
  const names = ['BT_ANDROID_PRODUCTION', 'BT_ANDROID_PHYSICAL_QA', keyName,
    'EXPO_PUBLIC_BT_ANDROID_LAB_URL', 'EXPO_PUBLIC_BT_ANDROID_PILOT_PUBLISHABLE_KEY']
  const before = names.map(name => process.env[name])
  try {
    for (const name of names) delete process.env[name]
    Object.assign(process.env, values)
    return run()
  } finally {
    for (const [i, name] of names.entries()) {
      if (before[i] === undefined) delete process.env[name]
      else process.env[name] = before[i]
    }
  }
}

test('production identity, EAS project, OTA, backup and separated QA config', () => {
  const config = isolatedEnv({ BT_ANDROID_PRODUCTION: '1', [keyName]: key }, () => configure({ config: base }))
  assert.equal(config.name, 'ByteTorque')
  assert.equal(config.android.package, 'cl.bytetorque.app')
  assert.equal(config.android.allowBackup, false)
  assert.equal(config.updates.enabled, false)
  assert.equal(config.extra.eas.projectId, '1c0e1527-edfe-47c4-a176-23907fb492bb')
  assert.equal(config.extra.environment, 'production-apk')
  assert.ok(config.plugins.includes('./withProductionNetwork.js'))
  assert.ok(!JSON.stringify(config).includes(key))
  assert.equal(isolatedEnv({ BT_ANDROID_PHYSICAL_QA: '1' }, () => configure({ config: base })).android.package,
    'cl.bytetorque.qa.cp04')
  assert.equal(isolatedEnv({}, () => configure({ config: base })), base)
})

test('profile refuses QA, local endpoints, service secrets, JWT and missing bindings', () => {
  for (const value of ['', 'sb_secret_synthetic_fixture', 'eyJhbGciOi.example.signature', 'sb_publishable_integrated_qa_only']) {
    assert.equal(productionKey(value), false)
    assert.throws(() => isolatedEnv({ BT_ANDROID_PRODUCTION: '1', [keyName]: value },
      () => configure({ config: base })), /PUBLISHABLE_KEY_REQUIRED/)
  }
  for (const extra of [{ BT_ANDROID_PHYSICAL_QA: '1' }, { EXPO_PUBLIC_BT_ANDROID_LAB_URL: 'http://127.0.0.1:8000' },
    { EXPO_PUBLIC_BT_ANDROID_PILOT_PUBLISHABLE_KEY: key }]) {
    assert.throws(() => isolatedEnv({ BT_ANDROID_PRODUCTION: '1', [keyName]: key, ...extra },
      () => configure({ config: base })), /PROFILE_CONFLICT/)
  }
  assert.throws(() => isolatedEnv({ [keyName]: key }, () => configure({ config: base })), /KEY_OUTSIDE_PROFILE/)
})

test('only fixed HTTPS origin receives the headers and redirection is disabled', async () => {
  const seen = []
  const request = productionFetch(async (url, init) => {
    seen.push(url)
    assert.equal(init.redirect, 'error')
    assert.equal(init.credentials, 'omit')
    assert.equal(new Headers(init.headers).get('authorization'), 'Bearer synthetic')
    return new Response('ok')
  })
  for (const input of ['http://127.0.0.1:8000', 'http://suxcqqnmcjoezfxltoms.supabase.co',
    productionOrigin + '.invalid/rest/v1', productionOrigin.replace('https://', 'https://user@'),
    productionOrigin + ':8443']) {
    await assert.rejects(() => request(input), /ANDROID_REQUEST_DENIED/)
  }
  assert.equal(seen.length, 0)
  const url = productionOrigin + '/rest/v1/workshops'
  assert.equal(await (await request(url, { headers: { authorization: 'Bearer synthetic' }, redirect: 'follow' })).text(), 'ok')
  assert.deepEqual(seen, [url])
})
