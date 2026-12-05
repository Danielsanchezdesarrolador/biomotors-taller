const { productionKey, productionPackage, productionProject } = require('./connected/productionBinding')

module.exports = ({ config }) => {
  const production = process.env.BT_ANDROID_PRODUCTION === '1'
  const physicalQa = process.env.BT_ANDROID_PHYSICAL_QA === '1'
  const key = process.env.EXPO_PUBLIC_BT_ANDROID_PRODUCTION_PUBLISHABLE_KEY
  if (!production && !physicalQa && !key) return config
  if (production) {
    if (physicalQa || Object.keys(process.env).some(name =>
      /^EXPO_PUBLIC_BT_ANDROID_(?!PRODUCTION_PUBLISHABLE_KEY$)/.test(name) && process.env[name]))
      throw Error('BT_ANDROID_PRODUCTION_PROFILE_CONFLICT')
    if (!productionKey(key)) throw Error('BT_ANDROID_PRODUCTION_PUBLISHABLE_KEY_REQUIRED')
    return {
      ...config,
      owner: 'danielsanchezdesarollador',
      name: 'ByteTorque',
      android: { ...config.android, package: productionPackage, allowBackup: false, softwareKeyboardLayoutMode: 'resize' },
      extra: { ...config.extra, environment: 'production-apk', eas: { projectId: productionProject } },
      updates: { ...config.updates, enabled: false },
      plugins: [...(config.plugins ?? []), './withProductionNetwork.js'],
    }
  }
  if (key) throw Error('BT_ANDROID_PRODUCTION_KEY_OUTSIDE_PROFILE')
  return {
    ...config,
    name: 'ByteTorque QA CP04',
    android: { ...config.android, package: 'cl.bytetorque.qa.cp04' },
    extra: { ...config.extra, environment: 'cp04-physical-qa' },
    plugins: [...(config.plugins ?? []), './withCp04QaNetwork.js'],
  }
}
