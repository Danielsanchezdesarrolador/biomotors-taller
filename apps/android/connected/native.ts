import 'react-native-url-polyfill/auto'
import {createClient,type SupabaseClient} from '@supabase/supabase-js'
import * as SecureStore from 'expo-secure-store'
import * as Crypto from 'expo-crypto'
import {File,Paths} from 'expo-file-system'
import {getContentUriAsync} from 'expo-file-system/legacy'
import {startActivityAsync} from 'expo-intent-launcher'
import {Platform} from 'react-native'
import {fetchWithTimeout} from '../../../src/auth/fetchWithTimeout'
import {supabaseGateway} from '../../../src/auth/supabaseGateway'
import {AuthController} from '../../../src/auth/controller'
import {secureJournal, type Vault} from './secureJournal'
import {previewCustody} from './previewCustody'

const labOrigin=/^http:\/\/(?:127\.0\.0\.1|10\.0\.2\.2):[1-9][0-9]{3,4}$/
const keyOptions={keychainService:'ByteTorque.Mobile02B.Lab',keychainAccessible:SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY}
export const vault:Vault={
 getItem:k=>SecureStore.getItemAsync(k,keyOptions),
 setItem:(k,v)=>SecureStore.setItemAsync(k,v,keyOptions),
 removeItem:k=>SecureStore.deleteItemAsync(k,keyOptions),
}
export const textHash=(text:string)=>Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256,text)
const sessionStorage=secureJournal(vault,textHash)
export const protectedDrafts=sessionStorage
export const newOperationId=()=>Crypto.randomUUID()
export async function bytesHash(bytes:Uint8Array){
 const hash=await Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256,Uint8Array.from(bytes))
 return Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('')
}
export function runtime():{client:SupabaseClient|null;controller:AuthController}{
 const url=process.env.EXPO_PUBLIC_BT_ANDROID_LAB_URL??''
 const publicKey=process.env.EXPO_PUBLIC_BT_ANDROID_LAB_PUBLISHABLE_KEY??''
 // Require a public key and a local stack. Reject hosted and privileged configuration.
 if(Platform.OS!=='android'||!labOrigin.test(url)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(publicKey))
   return {client:null,controller:new AuthController(null,'Conecta el laboratorio local para iniciar sesión.')}
 const client=createClient(url,publicKey,{global:{fetch:fetchWithTimeout},auth:{
   storage:sessionStorage,persistSession:true,autoRefreshToken:false,detectSessionInUrl:false,flowType:'pkce',
 }})
 return {client,controller:new AuthController(supabaseGateway(client))}
}
const previews=previewCustody({
 newFile:()=>{
  const file=new File(Paths.cache,'bt-mobile-lab-'+Crypto.randomUUID()+'.pdf')
  return {
   name:file.name,
   create:()=>file.create({overwrite:false}),
   write:bytes=>file.write(bytes),
   erase:()=>{if(file.exists)file.delete()},
   contentUri:()=>getContentUriAsync(file.uri),
  }
 },
 files:()=>Paths.cache.list().flatMap(item=>item instanceof File
  ? [{name:item.name,erase:()=>{if(item.exists)item.delete()}}] : []),
 open:uri=>startActivityAsync('android.intent.action.VIEW',{data:uri,type:'application/pdf',flags:1}),
 now:Date.now,
})
export const viewOriginal=previews.view
export const cleanAbandonedPreviews=previews.reap
export const closePreviews=previews.closeAll
