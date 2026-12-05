import Constants,{ExecutionEnvironment} from 'expo-constants'
import {fetch as expoFetch} from 'expo/fetch'
import {productionKey, productionOrigin, productionPackage} from './productionBinding'
import {productionFetch} from './productionFetch'

export const production:boolean=true
export const storageNamespace='ByteTorque.Android.Production'
export const previewPrefix='bt-android-production-'
export const unavailable='El acceso no está disponible en este dispositivo. Instala la versión oficial de ByteTorque.'

export function connection(platform:string) {
 const key=process.env.EXPO_PUBLIC_BT_ANDROID_PRODUCTION_PUBLISHABLE_KEY??''
 const config=Constants.expoConfig
 if(platform!=='android'||__DEV__||Constants.executionEnvironment===ExecutionEnvironment.StoreClient||
    config?.extra?.environment!=='production-apk'||config.android?.package!==productionPackage||!productionKey(key)) return null
 return {origin:productionOrigin,key,fetch:productionFetch(expoFetch)}
}
