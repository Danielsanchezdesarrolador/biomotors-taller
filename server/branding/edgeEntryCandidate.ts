/** Offline candidate only; deploying/activating requires independent authorization. */
import {createClient} from '@supabase/supabase-js'
import {brandingHandler} from './handler'
import {brandingPorts} from './supabase'
declare const Deno:{env:{get:(name:string)=>string|undefined};serve:(h:(r:Request)=>Promise<Response>)=>void}
const required=(n:string)=>{const s=Deno.env.get(n);if(!s)throw Error('SERVER_NOT_CONFIGURED');return s}
const options={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}}
Deno.serve(brandingHandler(brandingPorts(a=>createClient(required('SUPABASE_URL'),required('BT_CP05_PUBLISHABLE_KEY'),{...options,global:{headers:{Authorization:a}}}),createClient(required('SUPABASE_URL'),required('SUPABASE_SERVICE_ROLE_KEY'),options)),Deno.env.get('BT_CP05_ALLOWED_ORIGIN')||'https://bytetorque.cl'))
