// Offline candidate. Enabled only after explicit rollout and independent SQL/legal approval.
import {createClient} from 'npm:@supabase/supabase-js@2.119.0'
import {selfregIngress} from '../../../server/selfreg/ingress.ts'

import {approvedNoticePattern} from '../../../src/selfreg/contracts.ts'
import {perimeterKeyPattern,requireSelfregPerimeter} from '../../../server/selfreg/perimeter.ts'

const perimeterKey=Deno.env.get('BT_SELFREG_PERIMETER_KEY')??''
const noticeVersion=Deno.env.get('BT_SELFREG_NOTICE_VERSION')??''
const origin=Deno.env.get('BT_SELFREG_ALLOWED_ORIGIN')??''
const url=Deno.env.get('SUPABASE_URL')??''
const secret=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')??''
const privacy=Deno.env.get('BT_SELFREG_WORKSHOP_NOTICE_ENABLED')==='true'
const enabled=Deno.env.get('BT_SELFREG_INGRESS_ENABLED')==='true'&&/^https:\/\/[^/]+$/.test(origin)&&!!url&&!!secret&&perimeterKeyPattern.test(perimeterKey)&&(privacy||approvedNoticePattern.test(noticeVersion))
const client=enabled?createClient(url,secret,{auth:{persistSession:false,autoRefreshToken:false}}):null
Deno.serve(requireSelfregPerimeter(perimeterKey,selfregIngress({origin,enabled,noticeVersion,privacy,rpc:(name,args)=>client?client.rpc(name,args):Promise.resolve({data:null,error:true})})))
