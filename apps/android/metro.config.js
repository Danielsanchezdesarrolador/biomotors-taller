const {getDefaultConfig}=require('expo/metro-config')
const path=require('node:path')
const config=getDefaultConfig(__dirname)
const root=path.resolve(__dirname,'../..')
config.watchFolders=[...new Set([...(config.watchFolders??[]),path.join(root,'src'),path.join(root,'server')])]
config.resolver.nodeModulesPaths=[path.join(__dirname,'node_modules')]
if(process.env.BT_ANDROID_PRODUCTION==='1'){
 const nativePath=path.join(__dirname,'connected','native.ts')
 config.resolver.resolveRequest=(context,moduleName,platform)=>
  context.resolveRequest(context,
   path.normalize(context.originModulePath)===nativePath&&moduleName==='./settings'?'./settings.production':moduleName,platform)
}
module.exports=config
