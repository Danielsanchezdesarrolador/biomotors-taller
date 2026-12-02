export function rutKey(raw: string) {
  if(raw.length>16||!/^[0-9.]+-?[0-9kK]$/.test(raw))throw Error('INVALID_RUT')
  const value=raw.replaceAll('.','').replace('-','').toUpperCase(), body=value.slice(0,-1)
  if(!/^[1-9][0-9]{6,7}$/.test(body))throw Error('INVALID_RUT')
  let sum=0, multiplier=2
  for(const digit of [...body].reverse()){sum+=Number(digit)*multiplier;multiplier=multiplier===7?2:multiplier+1}
  const n=11-sum%11, check=n===11?'0':n===10?'K':String(n)
  if(check!==value.at(-1))throw Error('INVALID_RUT')
  return body+'-'+check
}
