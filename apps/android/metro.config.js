const {getDefaultConfig}=require('expo/metro-config')
const path=require('node:path')
const config=getDefaultConfig(__dirname)
const root=path.resolve(__dirname,'../..')
config.watchFolders=[...new Set([...(config.watchFolders??[]),path.join(root,'src'),path.join(root,'server')])]
config.resolver.nodeModulesPaths=[path.join(__dirname,'node_modules')]
module.exports=config
