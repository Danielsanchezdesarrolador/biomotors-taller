/** Platform-neutral semantic names. Values live ONLY in tokens.css; consumers inject a resolver. */
export const tokenProperties={navy:'--bt-navy',deep:'--bt-deep',blue:'--bt-blue',sky:'--bt-sky',text:'--bt-text',muted:'--bt-muted',border:'--bt-border',focus:'--bt-focus',font:'--bt-font-family',baseText:'--bt-base-text',baseBackground:'--bt-base-background',shadowInitial:'--bt-shadow-initial',shadowRefined:'--bt-shadow-refined'} as const
export type SemanticToken=keyof typeof tokenProperties
export function resolveTokens(read:(property:string)=>string):Record<SemanticToken,string>{return Object.fromEntries(Object.entries(tokenProperties).map(([name,property])=>[name,read(property).trim()])) as Record<SemanticToken,string>}
