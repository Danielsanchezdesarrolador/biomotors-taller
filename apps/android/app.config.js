module.exports = ({ config }) => {
  if (process.env.BT_ANDROID_PHYSICAL_QA !== '1') return config
  return {
    ...config,
    name: 'ByteTorque QA CP04',
    android: { ...config.android, package: 'cl.bytetorque.qa.cp04' },
    extra: { ...config.extra, environment: 'cp04-physical-qa' },
    plugins: [...(config.plugins ?? []), './withCp04QaNetwork.js'],
  }
}
