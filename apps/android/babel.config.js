module.exports=function(api){
 api.cache(true)
 return {presets:[require.resolve('babel-preset-expo',{paths:[require.resolve('expo/package.json')]})],plugins:[function({types:t}){
  return {visitor:{MemberExpression(path,state){
   const {node}=path
   const object=node.object
   if(!t.isMemberExpression(object)||!t.isMetaProperty(object.object)||object.object.meta.name!=='import'||
      !t.isIdentifier(object.property,{name:'env'}))return
   if(!state.filename.endsWith('/src/ordenes/cp04Repository.ts')||!t.isIdentifier(node.property)||
      !['VITE_BT_RECORDS_PRIVATE_ENABLED','VITE_BT_AGENDA_ENABLED','VITE_BT_MULTIPUNTO_V2_ENABLED','VITE_BT_MULTIPUNTO_COMPACT_ENABLED'].includes(node.property.name))
     throw path.buildCodeFrameError('Unmapped web capability in Android')
   // The lab schema must expose both official lifecycle projections.
   path.replaceWith(t.stringLiteral(node.property.name.startsWith('VITE_BT_MULTIPUNTO')?'false':'true'))
  }}}
 }]}
}
