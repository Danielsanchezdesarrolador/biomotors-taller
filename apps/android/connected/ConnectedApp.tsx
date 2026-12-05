import {useEffect,useMemo,useRef,useState,useSyncExternalStore,type ReactNode,type ComponentProps} from 'react'
import {ActivityIndicator,AppState,BackHandler,Image,ImageBackground,KeyboardAvoidingView,Pressable,ScrollView,StatusBar,StyleSheet,Text,TextInput,View} from 'react-native'
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context'
import Ionicons from '@expo/vector-icons/Ionicons'
import type {SupabaseClient} from '@supabase/supabase-js'
import {cp04Repository} from '../../../src/ordenes/cp04Repository'
import {invalidateDocuments} from '../../../src/auth/documentAccess'
import type {AuthController,Context} from '../../../src/auth/controller'
import {latestForMultipuntoItem,multipuntoSavedState,multipuntoDisplayNote} from '../../../src/ordenes/cp04Multipunto'
import {categories,type Result} from '../../../src/informes/multipunto/multipuntoTemplate'
import type {Finding,OrderWithVehicle} from '../../../src/ordenes/cp04Contracts'
import type {MPDocument} from '../../../server/multipunto/protocol'
import {pointItems,inspectionWriter,writable} from './inspection'
import {originals} from './pdf'
import {cp04VersionedWrite} from '../../../src/ordenes/cp04VersionedWrite'
import {runtime,production,bytesHash,textHash,viewOriginal,protectedDrafts,cleanAbandonedPreviews,closePreviews,newOperationId} from './native'

const colors={navy:'#061c39',blue:'#0058d9',base:'#f3f7fd',text:'#091a3c',muted:'#425d7e',border:'#d7e3f7'}
const labels={ok:'OK',attention:'Requiere atención',immediate:'Cambio inmediato',unreviewed:'Sin revisar'}
const orderLabels={received:'Pendiente',inspecting:'En inspección',in_service:'En servicio',ready:'Lista para entregar',closed:'Cerrada'}
const roleLabels={owner:'Propietario',admin:'Administrador',mechanic:'Mecánico',reception:'Recepción'}
type Glyph=ComponentProps<typeof Ionicons>['name']
type Screen='home'|'orders'|'vehicles'|'more'|'order'|'vehicle'|'inspection'|'pdf'
type NavItem=readonly [Screen,string,Glyph]
const tabs:NavItem[]=[['home','Inicio','home-outline'],['orders','Órdenes','clipboard-outline'],['vehicles','Vehículos','car-outline'],['more','Más','ellipsis-horizontal']]
const vehicleName=(row:OrderWithVehicle)=>row.vehicle.make+' '+row.vehicle.model
const shortOrder=(row:OrderWithVehicle)=>'OT · '+row.order.id.slice(0,8).toUpperCase()
function Button({title,onPress,primary=false,disabled=false,children}:{title:string;onPress:()=>void;primary?:boolean;disabled?:boolean;children?:ReactNode}){
 return <Pressable accessibilityRole="button" accessibilityLabel={title} accessibilityState={{disabled}}
  disabled={disabled} onPress={onPress} style={[s.button,primary&&s.primary,disabled&&s.disabled]}>
  {children}<Text style={[s.buttonText,primary&&s.primaryText]}>{title}</Text></Pressable>
}
function Card({children}:{children:ReactNode}){return <View style={s.card}>{children}</View>}
function Busy(){return <ActivityIndicator color={colors.blue} accessibilityLabel="Cargando"/>}
function notice(code:string){
 const dictionary:Record<string,string>={
  confirmed:'Guardado confirmado por el servidor.',uncertain:'Envío sin confirmación. Reconsulta el estado. La aplicación no repetirá el envío.',
  rejected:'El servidor rechazó el cambio. Se conservó tu borrador.',
  conflict:'Hay una versión más reciente. Revisa el cambio antes de volver a marcar.',
  'read-only':'La orden solo admite consulta.',empty:'No hay cambios pendientes.',
 }
 return dictionary[code]??'No se pudo completar la operación. Revisa la conexión y vuelve a consultar.'
}
export default function App(){
 const [{client,controller}]=useState(runtime)
 const state=useSyncExternalStore(controller.subscribe,controller.getSnapshot)
 const [email,setEmail]=useState(''),[password,setPassword]=useState('')
 useEffect(()=>{
  cleanAbandonedPreviews()
  const authority=()=>{
   const {context,phase,authorityVersion}=controller.getSnapshot()
   return context&&['authorized','restricted'].includes(phase)
    ? JSON.stringify([context.userId,context.workshop.id,context.role,context.documentsEnabled,authorityVersion]) : null
  }
  let previous=authority()
  const stopWatching=controller.subscribe(()=>{
   const next=authority()
   if(next!==previous){previous=next;closePreviews()}
   if(controller.getSnapshot().phase==='signing-out'){setEmail('');setPassword('')}
  })
  const stop=controller.start()
  if(AppState.currentState==='active')client?.auth.startAutoRefresh()
  const app=AppState.addEventListener('change',phase=>{
    if(phase==='active'){
      cleanAbandonedPreviews()
      client?.auth.startAutoRefresh()
      void controller.validate()
    }else{client?.auth.stopAutoRefresh();invalidateDocuments()}
  })
  return ()=>{app.remove();client?.auth.stopAutoRefresh();stopWatching();closePreviews();stop()}
 },[client,controller])
 const context=state.context
 return <SafeAreaProvider><SafeAreaView style={s.root}><StatusBar barStyle="light-content"/>
  <View style={s.header}><Image source={require('../assets/brand/logo-horizontal-dark.png')} resizeMode="contain" style={s.logo}/>
  {context&&<Text style={s.headerText}>{roleLabels[context.role]}</Text>}</View>
  {!production&&<View style={s.lab}><Text style={s.muted}>LABORATORIO ANDROID</Text></View>}
  {client&&context&&['authorized','restricted'].includes(state.phase)
   ?<Workspace key={[context.userId,context.workshop.id,context.role,state.authorityVersion].join(':')} {...{client,controller,context}}/>
   :<KeyboardAvoidingView style={s.flex} behavior="height"><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.content,production&&s.loginContent]}>
    <View style={[production&&s.loginCard]}>
    <Text accessibilityRole="header" style={s.title}>{production?'Inicia sesión':'Acceso al taller'}</Text>
    <Text accessibilityLiveRegion="polite" style={s.muted}>{state.message}</Text>
    {state.choices?.map(choice=><Button key={choice.workshop.id} title={choice.workshop.name+' · '+roleLabels[choice.role]} onPress={()=>void controller.choose(choice.workshop.id)}/>)}
    {client&&['anonymous','error','unconfirmed','no-membership'].includes(state.phase)&&<>
     <TextInput accessibilityLabel="Correo electrónico" autoCapitalize="none" autoCorrect={false} autoComplete="email" keyboardType="email-address" returnKeyType="next" value={email} onChangeText={setEmail} style={s.input} placeholder={production?'Correo electrónico':'Correo del laboratorio'} placeholderTextColor={colors.muted}/>
     <TextInput accessibilityLabel="Contraseña" autoComplete="current-password" secureTextEntry value={password} onChangeText={setPassword} style={s.input} placeholder="Contraseña" placeholderTextColor={colors.muted}/>
     <Button primary title="Ingresar" disabled={!email.trim()||!password} onPress={()=>{void controller.login(email,password);setPassword('')}}/>
    </>}
    {state.phase==='offline'&&<Button title="Restablecer sesión" onPress={()=>void controller.validate()}/>}
    {['checking','signing-in','signing-out'].includes(state.phase)&&<Busy/>}
    </View>
   </ScrollView></KeyboardAvoidingView>}
 </SafeAreaView></SafeAreaProvider>
}
function Workspace({client,controller,context}:{client:SupabaseClient;controller:AuthController;context:Context}){
 const snapshot=controller.getSnapshot()
 const authorityVersion=useRef(snapshot.authorityVersion).current
 const alive=useRef(true)
 const repo=useMemo(()=>cp04Repository(client,context),[client,context.userId,context.workshop.id,context.role])
 const [screen,setScreen]=useState<Screen>('home'),[rows,setRows]=useState<OrderWithVehicle[]>([]),[selected,setSelected]=useState<OrderWithVehicle|null>(null)
 const [filter,setFilter]=useState('all'),[search,setSearch]=useState(''),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 const [vehicleReturn,setVehicleReturn]=useState<Screen>('vehicles')
 const navigationGeneration=useRef(0),selectedId=useRef<string|null>(null)
 const inspectionWriting=useRef(false)
 const scroll=useRef<ScrollView>(null)
 function assertCurrent(){
  const current=controller.getSnapshot(),c=current.context
  if(!alive.current||current.authorityVersion!==authorityVersion||!c||c.userId!==context.userId||c.workshop.id!==context.workshop.id||c.role!==context.role||
   !['authorized','restricted'].includes(current.phase))throw Error('AUTHORITY_CHANGED')
 }
 function go(next:Screen){
  if(inspectionWriting.current)return
  navigationGeneration.current++
  setScreen(next);setMessage('');scroll.current?.scrollTo({y:0,animated:false})
 }
 async function reload(){
  setBusy(true);setMessage('')
  try{assertCurrent();const orders=await repo.recentOrders(true);assertCurrent();setRows(orders)}
  catch{if(alive.current){setRows([]);setMessage('No se pudieron consultar las órdenes. Verifica la sesión y la conexión.')}}
  finally{if(alive.current)setBusy(false)}
 }
 useEffect(()=>{
  alive.current=true
  if(context.operationsEnabled)void reload()
  return ()=>{alive.current=false;repo.dispose();invalidateDocuments()}
 },[repo,context.operationsEnabled])
 async function open(row:OrderWithVehicle,target:Screen){
  const request=++navigationGeneration.current
  setBusy(true)
  try{
   assertCurrent();const current=await repo.getOrder(row.order.id,true);assertCurrent()
   if(request!==navigationGeneration.current)return
   if(!current||current.order.vehicle_id!==row.vehicle.id||current.vehicle.id!==row.vehicle.id||current.vehicle.workshop_id!==context.workshop.id)
     throw Error('ORDER_SCOPE')
   selectedId.current=current.order.id;setSelected(current);go(target)
  }catch{if(alive.current&&request===navigationGeneration.current)setMessage('La ficha no está disponible para esta sesión.')}
  finally{if(alive.current)setBusy(false)}
 }
 useEffect(()=>{
  const sub=BackHandler.addEventListener('hardwareBackPress',()=>{
   if(screen==='inspection'||screen==='pdf'){go('order');return true}
   if(screen==='order'){go('orders');return true}
   if(screen==='vehicle'){go(vehicleReturn);return true}
   if(screen!=='home'){go('home');return true}
   return false
  })
  return ()=>sub.remove()
 },[screen,vehicleReturn])
 const enableInspection=context.inspectionEnabled===true
 const enableDocuments=context.documentsEnabled===true
 const visible=rows.filter(r=>(filter==='all'||(filter==='pending'&&r.order.status==='received')||
  (filter==='active'&&r.order.status!=='closed'))&&[vehicleName(r),r.vehicle.plate,shortOrder(r),r.order.complaint].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
 const vehicles=[...new Map(rows.map(r=>[r.vehicle.id,r])).values()]
 function scoped(selectedRow:OrderWithVehicle){
   assertCurrent()
   if(selectedId.current!==selectedRow.order.id)throw Error('ORDER_SCOPE')
 }
 const list=(items:OrderWithVehicle[],vehicle=false)=>items.map(row=><Pressable key={vehicle?row.vehicle.id:row.order.id} accessibilityRole="button"
   accessibilityLabel={(vehicle?'Vehículo ':shortOrder(row)+' ')+vehicleName(row)}
   onPress={()=>{if(vehicle)setVehicleReturn('vehicles');void open(row,vehicle?'vehicle':'order')}} style={s.card}>
    <Text style={s.bold}>{vehicleName(row)} · {row.vehicle.plate||'Sin patente'}</Text>
    <Text style={s.muted}>{vehicle?'Ficha técnica':shortOrder(row)+' · '+orderLabels[row.order.status]}</Text>
   </Pressable>)
 const view=()=>{
  if(screen==='more')return <><Text accessibilityRole="header" style={s.title}>Cuenta</Text><Button title="Verificar sesión y conexión" onPress={()=>void controller.validate()}/>
    <Button title="Cambiar taller" onPress={()=>void controller.changeWorkshop()}/><Button title="Cerrar sesión" onPress={()=>{closePreviews();void controller.logout()}}/></>
  if(!context.operationsEnabled)return <Card><Text style={s.bold}>Operación del taller no disponible</Text>
   <Button title="Verificar sesión y permisos" onPress={()=>void controller.validate()}/></Card>
  if(screen==='home')return <>
   <ImageBackground source={require('../assets/brand/hero-workshop.webp')} imageStyle={s.heroImage} style={s.hero}>
     <View style={s.heroCopy}><Text style={s.muted}>{context.workshop.name}</Text><Text accessibilityRole="header" style={s.title}>Centro de operaciones</Text></View>
   </ImageBackground>
   <View style={s.row}><Button title={rows.filter(r=>r.order.status!=='closed').length+' activas'} onPress={()=>{setFilter('active');go('orders')}}/>
   <Button title={rows.filter(r=>r.order.status==='received').length+' pendientes'} onPress={()=>{setFilter('pending');go('orders')}}/></View>
   <Text accessibilityRole="header" style={s.sub}>Atenciones activas</Text>{list(rows.filter(r=>r.order.status!=='closed').slice(0,5))}
  </>
  if(screen==='orders')return <><Text accessibilityRole="header" style={s.title}>Órdenes de trabajo</Text>
   <TextInput accessibilityLabel="Buscar órdenes" placeholder="Patente, vehículo u orden" value={search} onChangeText={setSearch} style={s.input}/>
   <View style={s.row}>{([['all','Todas'],['active','Activas'],['pending','Pendientes']]).map(([key,label])=>
    <Button key={key} title={label} primary={filter===key} onPress={()=>setFilter(key)}/>)}</View>
    {list(visible)}{!busy&&!visible.length&&<Text style={s.muted}>No hay órdenes para esta consulta.</Text>}
   </>
  if(screen==='vehicles')return <><Text accessibilityRole="header" style={s.title}>Vehículos de órdenes recientes</Text>{list(vehicles,true)}
   {!busy&&!vehicles.length&&<Text style={s.muted}>No hay vehículos en las órdenes consultadas.</Text>}</>
  if(!selected)return null
  if(screen==='inspection')return <Inspection client={client} key={selected.order.id} row={selected} repo={repo} context={context}
    back={()=>go('order')} onLocalWrite={writing=>{inspectionWriting.current=writing}}
    assertCurrent={()=>{scoped(selected);if(controller.getSnapshot().context?.inspectionEnabled!==true)throw Error('INSPECTION_DENIED')}} />
  if(screen==='pdf')return <DocumentScreen key={selected.order.id} row={selected} client={client}
    assertCurrent={()=>{scoped(selected);if(controller.getSnapshot().context?.documentsEnabled!==true)throw Error('PDF_DENIED')}} back={()=>go('order')}
    authorize={async()=>{
      const r=await repo.getOrder(selected.order.id,true);scoped(selected)
      if(!r||r.vehicle.id!==selected.vehicle.id||r.order.vehicle_id!==selected.vehicle.id)throw Error('PDF_SCOPE')
    }}/>
  return <>
   <Button title={screen==='vehicle'&&vehicleReturn==='order'?'Volver a la orden':'Volver a la lista'}
    onPress={()=>go(screen==='vehicle'?vehicleReturn:'orders')}/>
   <Card><Text style={s.muted}>{screen==='vehicle'?'Ficha técnica':shortOrder(selected)}</Text>
    <Text accessibilityRole="header" style={s.title}>{vehicleName(selected)}</Text>
    <Text style={s.muted}>{selected.vehicle.plate||'Sin patente'} · {orderLabels[selected.order.status]}</Text>
    <Text style={s.bold}>Kilometraje de ingreso</Text>
    <Text>{selected.order.intake_odometer==null?'No informado':selected.order.intake_odometer.toLocaleString('es-CL')+' km'}</Text>
    <Text style={s.bold}>Motivo de ingreso</Text><Text>{selected.order.complaint}</Text>
   </Card>
   {screen==='vehicle'?<>
    <Button title="Abrir orden asociada" onPress={()=>void open(selected,'order')}/>
    <Text accessibilityRole="header" style={s.sub}>Órdenes recientes del vehículo</Text>
    {list(rows.filter(r=>r.vehicle.id===selected.vehicle.id))}
    <PendingHistory key={selected.vehicle.id} repo={repo} vehicleId={selected.vehicle.id} check={()=>scoped(selected)}/>
   </>:<>
    <Button primary title="Abrir inspección" disabled={!enableInspection} onPress={()=>go('inspection')}/>
    <Button title="Ver vehículo" onPress={()=>{setVehicleReturn('order');go('vehicle')}}/>
    <Button title="Documentos archivados" disabled={!enableDocuments} onPress={()=>go('pdf')}/>
   </>}
  </>
 }
 const tab=screen==='vehicle'?'vehicles':['order','inspection','pdf'].includes(screen)?'orders':screen
 return <><ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>
  {busy&&<Busy/>}{message&&<Text style={s.notice} accessibilityLiveRegion="polite">{message}</Text>}{view()}
  {['home','orders','vehicles'].includes(screen)&&context.operationsEnabled&&<Button title="Actualizar" onPress={()=>void reload()}/>}
 </ScrollView>
 <View style={s.nav}>{tabs.map(([id,label,glyph])=><Pressable key={id} accessibilityRole="tab" accessibilityState={{selected:tab===id}}
  onPress={()=>go(id)} style={[s.tab,tab===id&&s.tabOn]}>
  <Ionicons name={glyph} color={tab===id?colors.blue:colors.muted} size={22}/><Text style={s.navText}>{label}</Text></Pressable>)}</View></>
}


function PendingHistory({repo,vehicleId,check}:{repo:ReturnType<typeof cp04Repository>;vehicleId:string;check:()=>void}){
 const [rows,setRows]=useState<Finding[]|null>(null),[error,setError]=useState(false)
 useEffect(()=>{
  let active=true
  void repo.pendingForVehicle(vehicleId).then(result=>{check();if(active)setRows(result)})
   .catch(()=>{if(active)setError(true)})
  return ()=>{active=false}
 },[repo,vehicleId])
 return <><Text accessibilityRole="header" style={s.sub}>Observaciones pendientes</Text>
  {error?<Text style={s.muted}>No se pudo consultar el historial técnico.</Text>:!rows?<Busy/>:
    rows.length?rows.map(row=><Card key={row.id}><Text style={s.bold}>{row.category}</Text><Text style={s.muted}>{row.note}</Text></Card>):
    <Text style={s.muted}>Sin observaciones pendientes.</Text>}
 </>
}

function Inspection({row,repo,context,back,assertCurrent,client,onLocalWrite}:{
 row:OrderWithVehicle;repo:ReturnType<typeof cp04Repository>;context:Context;client:SupabaseClient;back:()=>void;assertCurrent:()=>void;
 onLocalWrite:(writing:boolean)=>void
}){
 const scope=useMemo(()=>({userId:context.userId,workshopId:context.workshop.id,orderId:row.order.id,vehicleId:row.vehicle.id}),
  [context.userId,context.workshop.id,row.order.id,row.vehicle.id])
 const scopeRef=useRef(assertCurrent);scopeRef.current=assertCurrent
 const mounted=useRef(true)
 const check=()=>{if(!mounted.current)throw Error('VIEW_CLOSED');scopeRef.current()}
 const writer=useMemo(()=>inspectionWriter(repo,protectedDrafts,scope,check,textHash,
  {transport:cp04VersionedWrite(client,check),newId:newOperationId}),[repo,scope,client])
 const [group,setGroup]=useState(0),[findings,setFindings]=useState<Finding[]>([])
 const [drafts,setDrafts]=useState<Record<string,NonNullable<Awaited<ReturnType<typeof writer.read>>>>>({})
 const [conflicts,setConflicts]=useState<string[]>([])
 const [status,setStatus]=useState(''),[ready,setReady]=useState(false),[canWrite,setCanWrite]=useState(false)
 const [busy,setBusy]=useState(false),[editing,setEditing]=useState<{id:string,result:'attention'|'immediate',note:string}|null>(null)
 const [editStatus,setEditStatus]=useState('')
 const editingWrite=useRef<Promise<void>>(Promise.resolve())
 const pending=useRef(false)
 const category=categories[group]
 const points=pointItems.filter(item=>item.category===category.id)
 async function readLocal(){
  const entries=await Promise.all(pointItems.map(async item=>[item.id,await writer.read(item.id)] as const))
  check()
  setDrafts(Object.fromEntries(entries.filter((entry):entry is readonly [string,NonNullable<Awaited<ReturnType<typeof writer.read>>>]=>!!entry[1])))
  return entries
 }
 async function load(){
  check()
  const current=await repo.getOrder(scope.orderId,true)
  if(!current||current.order.vehicle_id!==scope.vehicleId||current.vehicle.id!==scope.vehicleId)throw Error('ORDER_SCOPE')
  const writeMode=await writer.refresh()
  const history=await repo.findingsForOrder(scope.orderId)
  const entries=await readLocal()
  check()
  setCanWrite(writeMode&&writable(current,scope));setFindings(history);setReady(true)
  return entries.filter(([,intent])=>intent&&intent.phase!=='editing').map(([id])=>id)
 }
 async function task(work:()=>Promise<void>){
  if(pending.current)return
  pending.current=true;setBusy(true)
  try{await work()}catch{
   try{await readLocal()}catch{/* The authority or vault can also be unavailable. */}
   if(mounted.current)setStatus('El cambio puede seguir pendiente. Reconsulta al recuperar la conexión.')
  }finally{pending.current=false;if(mounted.current)setBusy(false)}
 }
 async function recover(){
  await task(async()=>{
   await editingWrite.current.catch(()=>{})
   const local=await readLocal()
   const editable=local.find(([,intent])=>intent?.phase==='editing')
   if(editable?.[1]&&!editing){
    const [id,intent]=editable
    if(intent?.result==='attention'||intent?.result==='immediate'){
     setEditing({id,result:intent.result,note:intent.note??''})
     setGroup(categories.findIndex(item=>item.id===pointItems.find(point=>point.id===id)?.category))
     setEditStatus('Borrador local recuperado.')
    }
   }
   const keys=await load()
   const blocked:string[]=[]
   let result=''
   for(const id of keys){
    const outcome=await writer.sync(id)
    if(outcome==='conflict')blocked.push(id)
    if(!result||result==='confirmed')result=outcome
   }
   await load();setConflicts(blocked)
   setStatus(result?notice(result):'Inspección consultada en el servidor.')
  })
 }
 useEffect(()=>{
  mounted.current=true;void recover()
  return ()=>{mounted.current=false;onLocalWrite(false)}
 },[writer])
 const current=(id:string)=>latestForMultipuntoItem(pointItems.find(item=>item.id===id)!,findings,scope)
 function edit(next:NonNullable<typeof editing>){
  setEditing(next)
  setEditStatus('Guardando borrador local…')
  onLocalWrite(true)
  const baseline=current(next.id)
  const write:Promise<void>=editingWrite.current.catch(()=>{}).then(async()=>{
   if(editingWrite.current===write)await writer.edit(next.id,next.result,next.note,baseline)
  })
  editingWrite.current=write
  void write.then(()=>finish('Borrador local guardado.'),()=>finish('No se pudo guardar este borrador. Vuelve a intentarlo antes de salir.'))
  function finish(message:string){
   if(!mounted.current||editingWrite.current!==write)return
   onLocalWrite(false)
   setEditStatus(message)
  }
 }
 async function save(id:string,result:Result,note:string){
  if(['attention','immediate'].includes(result)&&!note.trim()){setStatus('Escribe una observación técnica.');return}
  await task(async()=>{
   if(!canWrite||!ready)throw Error('READ_ONLY')
   if(editing?.id===id){
    await editingWrite.current.catch(()=>writer.edit(id,editing.result,note,current(id)))
   }
   await writer.stage(id,result,note,current(id))
   check();setEditing(null);await readLocal();setStatus('Pendiente de confirmación.')
   const saved=await writer.sync(id)
   check();setStatus(notice(saved));if(saved==='conflict')setConflicts(values=>[...values,id]);await load()
  })
 }
 async function discard(id:string){
  await task(async()=>{await writer.discard(id);await load();setConflicts(values=>values.filter(v=>v!==id));setStatus('Se conservó el valor del servidor.')})
 }
 function discardEdit(){
  if(!editing)return
  const {id}=editing
  void task(async()=>{
   await editingWrite.current.catch(()=>{})
   if((await writer.read(id))?.phase==='editing')await writer.discard(id)
   editingWrite.current=Promise.resolve()
   setEditing(null);setEditStatus('');await readLocal()
  })
 }
 const reviewed=pointItems.filter(item=>multipuntoSavedState(current(item.id))!=='unreviewed').length
 return <>
  <Button title="Volver a la orden" onPress={back}/>
  <Text accessibilityRole="header" style={s.title}>Inspección multipunto</Text>
  <Text style={s.muted}>{shortOrder(row)} · {vehicleName(row)}</Text>
  <Card><Text style={s.bold}>{ready?reviewed+'/34 confirmados':'Confirmación pendiente de consulta'} · {Object.values(drafts).filter(intent=>intent.phase!=='editing').length} pendientes</Text>
   <Text accessibilityLiveRegion="polite" style={s.muted}>{status||'Consultando inspección…'}</Text>
   <Button title="Reconsultar y sincronizar" disabled={busy} onPress={()=>void recover()}/>
  </Card>
  <ScrollView horizontal showsHorizontalScrollIndicator accessibilityLabel="Categorías de inspección" contentContainerStyle={s.row}>
   {categories.map((c,i)=><Button key={c.id} primary={group===i} title={c.name} disabled={!!editing} onPress={()=>setGroup(i)}/>)}
  </ScrollView>
  <View style={s.row}>{(['ok','attention','immediate'] as const).map(value=><Text key={value} style={[s.legend,s[value]]}>{labels[value]}</Text>)}</View>
  <Text accessibilityRole="header" style={s.sub}>{category.name}</Text>
  {points.map(item=>{
   const value=current(item.id),result=multipuntoSavedState(value),draft=drafts[item.id],phase=draft?.phase
   const disabled=!ready||!canWrite||busy||!!phase||!!editing
   return <Card key={item.id}><View style={s.point}><Text style={[s.bold,s.pointName]}>{item.name}</Text>
    {(['ok','attention','immediate'] as const).map(mark=><Pressable key={mark} accessibilityRole="button"
      accessibilityLabel={item.name+': '+labels[mark]} accessibilityState={{disabled,selected:mark===result}}
      disabled={disabled} style={[s.mark,s[mark],mark===result&&s.marked,disabled&&s.disabled]}
      onPress={()=>mark==='ok'?void save(item.id,mark,''):edit({id:item.id,result:mark,note:multipuntoDisplayNote(value)})}>
      <Text style={s.bold}>{mark===result?'X':'·'}</Text>
    </Pressable>)}</View>
    <Text style={s.muted}>{phase==='submitted'?'En observación · sin acuse definitivo':phase==='draft'?'Cambio pendiente':value?'Servidor · '+labels[result]:'Sin revisar'}</Text>
    {!!value?.note&&<Text style={s.muted}>{multipuntoDisplayNote(value)}</Text>}
    {phase==='draft'&&<><Text style={s.muted}>Tu cambio · {labels[draft.result]}{draft.note?' · '+draft.note:''}</Text>
     <Button title={'Conservar servidor · '+item.name} disabled={busy} onPress={()=>void discard(item.id)}/>
     {conflicts.includes(item.id)&&<Button primary title={'Aplicar mi versión · '+item.name} disabled={busy||!canWrite}
      onPress={()=>void task(async()=>{
       await writer.rebase(item.id,value);const outcome=await writer.sync(item.id);check()
       await load();if(outcome!=='conflict')setConflicts(values=>values.filter(v=>v!==item.id));setStatus(notice(outcome))
      })}/>}
    </>}
    {ready&&canWrite&&value&&result!=='unreviewed'&&!phase&&<Button title={'Limpiar X · '+item.name} disabled={busy||!!editing} onPress={()=>void save(item.id,'unreviewed','')}/>}
    {editing?.id===item.id&&<View style={s.note}><TextInput accessibilityLabel={'Observación · '+item.name} value={editing.note}
      onChangeText={note=>edit({...editing,note})} editable={!busy} maxLength={1900} multiline style={s.input}/>
      <Text accessibilityLiveRegion="polite" style={s.muted}>{editStatus}</Text>
      <Button primary title="Aplicar observación" disabled={busy||!ready||!canWrite} onPress={()=>void save(item.id,editing.result,editing.note)}/>
      <Button title="Descartar borrador local" disabled={busy} onPress={discardEdit}/>
    </View>}
   </Card>
  })}
 </>
}

function DocumentScreen({row,client,assertCurrent,authorize,back}:{
 row:OrderWithVehicle;client:SupabaseClient;assertCurrent:()=>void;authorize:()=>Promise<void>;back:()=>void
}){
 const [documents,setDocuments]=useState<MPDocument[]>([]),[status,setStatus]=useState('Consultando originales…')
 const [busy,setBusy]=useState(true),[presenting,setPresenting]=useState(false)
 const live=useRef(true),opening=useRef<AbortController|null>(null)
 const check=()=>{if(!live.current)throw Error('VIEW_CLOSED');assertCurrent()}
 const repository=originals(client,row.order.workshop_id,row.order.id,check,authorize,bytesHash)
 useEffect(()=>{
  live.current=true
  void repository.list().then(xs=>{check();setDocuments(xs);setStatus(xs.length?'':'Aún no hay originales archivados.')})
   .catch(()=>{if(live.current)setStatus('No se pudo autorizar la consulta documental.')})
   .finally(()=>{if(live.current)setBusy(false)})
  return ()=>{live.current=false;opening.current?.abort()}
 },[row.order.id])
 async function show(doc:MPDocument){
  if(opening.current)return
  const preview=new AbortController()
  opening.current=preview;setPresenting(true);setStatus('')
  try{const bytes=await repository.read(doc);check();await viewOriginal(bytes,check,preview.signal)}
  catch{if(live.current)setStatus('No se pudo verificar o abrir el PDF. Confirma el acceso y el visor del dispositivo.')}
  finally{opening.current=null;if(live.current)setPresenting(false)}
 }
 return <>
  <Button title="Volver a la orden" onPress={back}/>
  <Text accessibilityRole="header" style={s.title}>PDF originales</Text>
  <Text style={s.muted}>{shortOrder(row)} · {vehicleName(row)}</Text>
  {busy&&<Busy/>}
  {!!status&&<Text accessibilityLiveRegion="polite" style={s.notice}>{status}</Text>}
  {documents.map(doc=><Card key={doc.id}><Text style={s.bold}>Inspección · revisión {doc.revision}</Text>
   <Button primary title={'Abrir PDF original · revisión '+doc.revision} disabled={presenting} onPress={()=>void show(doc)}/>
  </Card>)}
 </>
}
const s=StyleSheet.create({
 root:{flex:1,backgroundColor:colors.navy},flex:{flex:1,backgroundColor:colors.base},
 header:{minHeight:59,paddingHorizontal:16,backgroundColor:colors.navy,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
 logo:{width:174,height:48},headerText:{color:'#eef5ff',fontSize:13,fontWeight:'700'},
 lab:{padding:9,paddingHorizontal:16,backgroundColor:'#e7f0ff'},
 content:{padding:15,gap:9,backgroundColor:colors.base,flexGrow:1},
 loginContent:{justifyContent:'center',paddingHorizontal:22,paddingVertical:24},
 loginCard:{borderRadius:18,borderWidth:1,borderColor:colors.border,backgroundColor:'#fff',padding:20,gap:12},
 title:{color:colors.text,fontSize:26,fontWeight:'800',letterSpacing:-0.6},
 sub:{color:colors.text,fontSize:18,fontWeight:'800',marginTop:8},
 muted:{color:colors.muted,fontSize:13},bold:{color:colors.text,fontSize:15,fontWeight:'700'},
 notice:{color:'#644300',backgroundColor:'#fff1cf',padding:10,borderRadius:11},
 button:{minHeight:44,minWidth:44,borderRadius:11,borderWidth:1,borderColor:'#bfd2ed',backgroundColor:'#fff',
  paddingHorizontal:12,paddingVertical:9,alignItems:'center',justifyContent:'center',alignSelf:'flex-start',flexDirection:'row',flexShrink:1},
 primary:{backgroundColor:colors.blue,borderColor:colors.blue},disabled:{opacity:0.55},
 buttonText:{fontWeight:'700',color:'#153c6b',fontSize:14},primaryText:{color:'white'},
 card:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.border,borderRadius:15,padding:11,gap:6,minHeight:44},
 row:{flexDirection:'row',gap:8,alignItems:'center',flexWrap:'wrap'},
 input:{minHeight:46,borderWidth:1,borderColor:'#aac4e8',borderRadius:10,color:colors.text,backgroundColor:'white',padding:10,fontSize:16},
 hero:{minHeight:135,justifyContent:'center',borderRadius:16,overflow:'hidden',backgroundColor:'#eaf3ff'},
 heroImage:{opacity:0.38},heroCopy:{padding:16,gap:7,width:'72%',backgroundColor:'#eaf3ffcf'},
 nav:{backgroundColor:'#fff',flexDirection:'row',padding:6,gap:4,borderTopWidth:1,borderTopColor:colors.border},
 tab:{flex:1,minHeight:52,minWidth:44,alignItems:'center',justifyContent:'center',gap:3,borderRadius:11},tabOn:{backgroundColor:'#e5efff'},
 navText:{fontSize:11,fontWeight:'700',color:'#244873'},
 point:{flexDirection:'row',flexWrap:'wrap',gap:4,alignItems:'center'},pointName:{flex:1,minWidth:80},
 mark:{width:44,height:44,borderRadius:10,alignItems:'center',justifyContent:'center',borderWidth:1,borderColor:'#bbcfe9'},
 marked:{borderWidth:2,borderColor:'#17395e'},ok:{backgroundColor:'#e0f7e8'},attention:{backgroundColor:'#fff0bf'},immediate:{backgroundColor:'#ffe5e6'},
 legend:{fontSize:11,fontWeight:'700',padding:5,borderRadius:6,color:'#25394c'},note:{gap:7},
})
