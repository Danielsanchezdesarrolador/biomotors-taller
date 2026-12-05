const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins')

module.exports = config => withAndroidManifest(config, mod => {
  const app = AndroidConfig.Manifest.getMainApplicationOrThrow(mod.modResults)
  if (app.$['android:networkSecurityConfig']) {
    throw Error('BT_ANDROID_PRODUCTION_NETWORK_CONFIG_UNEXPECTED')
  }
  app.$['android:usesCleartextTraffic'] = 'false'
  app.$['android:allowBackup'] = 'false'
  return mod
})
