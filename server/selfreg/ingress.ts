import { isUUID, normalizeSelfreg, syntheticNoticeVersion, sha256, tokenPattern } from '../../src/selfreg/contracts.ts'

type Reply = { data: unknown; error: unknown }
type Rpc = (name: string, args: Record<string, unknown>) => PromiseLike<Reply>

export function selfregIngress({ origin, enabled, rpc, noticeVersion = syntheticNoticeVersion }: { origin: string; enabled: boolean; rpc: Rpc; noticeVersion?: string }) {
  return async (request: Request) => {
    const headers = { 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff', 'Referrer-Policy':'no-referrer', Vary:'Origin' }
    const deny = (status: number, code: string) => Response.json({ error:code }, { status, headers })
    if (request.headers.get('origin') !== origin) return deny(403,'ORIGIN_DENIED')
    Object.assign(headers, { 'Access-Control-Allow-Origin':origin, 'Access-Control-Allow-Methods':'POST, OPTIONS', 'Access-Control-Allow-Headers':'content-type, apikey' })
    if (request.method === 'OPTIONS') return new Response(null,{ status:204, headers })
    if (!enabled) return deny(503,'UNAVAILABLE')
    if (request.method !== 'POST') return deny(405,'METHOD')
    if (request.headers.get('content-type')?.split(';',1)[0].trim().toLowerCase()!=='application/json') return deny(415,'FORMAT')
    let body: Record<string,unknown>
    try {
      const reader=request.body?.getReader()
      if(!reader)return deny(400,'INVALID')
      const decoder=new TextDecoder('utf-8',{fatal:true})
      let size=0, text='', timedOut=false
      const timeout=setTimeout(()=>{timedOut=true;void reader.cancel().catch(()=>{})},5000)
      try{
        for(;;){
          const part=await reader.read()
          if(part.done)break
          size+=part.value.byteLength
          if(size>8192){void reader.cancel().catch(()=>{});return deny(413,'TOO_LARGE')}
          text+=decoder.decode(part.value,{stream:true})
        }
        if(timedOut)return deny(408,'BODY_TIMEOUT')
        body=JSON.parse(text+decoder.decode())
      }finally{clearTimeout(timeout)}
      if(!body||typeof body!=='object'||Array.isArray(body))return deny(422,'INVALID')
    }catch{return deny(422,'INVALID')}
    try {
      const token=typeof body.token==='string'?body.token:''
      if(!tokenPattern.test(token))return deny(422,'INVALID')
      const tokenHash=await sha256(token)
      // Debit before validating fields. Keep the debit when the submission fails.
      const budget=await rpc('bt_selfreg_scoped_budget',{token_hash:tokenHash})
      if(budget.error)return deny(503,'UNAVAILABLE')
      if(budget.data==='limited')return deny(429,'RATE_LIMIT')
      if(budget.data==='unavailable')return deny(409,'NOT_CONFIRMED')
      if(budget.data!=='allowed')return deny(503,'UNAVAILABLE')
      if(Object.keys(body).some(k=>!['token','requestId','payload','version','trap'].includes(k))||
        body.version!==1||body.trap!==''||!isUUID(body.requestId))return deny(422,'INVALID')
      let payload
      try{payload=normalizeSelfreg(body.payload)}catch{return deny(422,'INVALID')}
      if(payload.noticeVersion!==noticeVersion)return deny(422,'INVALID')
      const reply=await rpc('bt_selfreg_submit',{token_hash:tokenHash,rid:body.requestId,body:payload,v:1})
      const result=reply.data as {receipt?:unknown;status?:unknown}|null
      if(reply.error||result?.status!=='received'||!isUUID(result.receipt))return deny(409,'NOT_CONFIRMED')
      return Response.json({receipt:result.receipt,status:'received'},{status:202,headers})
    }catch{return deny(503,'UNAVAILABLE')}
  }
}
