import {fetchWithTimeout} from '../../../src/auth/fetchWithTimeout'

const labOrigin=/^http:\/\/(?:127\.0\.0\.1|10\.0\.2\.2):[1-9][0-9]{3,4}$/
export const production:boolean=false
export const storageNamespace='ByteTorque.Mobile02B.Lab'
export const previewPrefix='bt-mobile-lab-'
export const unavailable='Conecta el laboratorio local para iniciar sesión.'

export function connection(platform:string) {
 const origin=process.env.EXPO_PUBLIC_BT_ANDROID_LAB_URL??''
 const key=process.env.EXPO_PUBLIC_BT_ANDROID_LAB_PUBLISHABLE_KEY??''
 if(platform!=='android'||!labOrigin.test(origin)||!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return null
 return {origin,key,fetch:fetchWithTimeout}
}
