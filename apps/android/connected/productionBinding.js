const productionOrigin = 'https://suxcqqnmcjoezfxltoms.supabase.co'
const productionPackage = 'cl.bytetorque.app'
const productionProject = '1c0e1527-edfe-47c4-a176-23907fb492bb'

function productionKey(value) {
  return typeof value === 'string' && /^sb_publishable_[A-Za-z0-9_-]{8,200}$/.test(value)
    && !/^sb_publishable_(?:synthetic|test|integrated_qa|example)(?:_|$)/i.test(value)
}

module.exports = { productionOrigin, productionPackage, productionProject, productionKey }
