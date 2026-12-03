"""Fail-closed readiness check for the authorized, local APK runner."""
import json, os, re, sys
from urllib.error import HTTPError
from urllib.request import build_opener, ProxyHandler, Request
base=os.environ.get('EXPO_PUBLIC_BT_ANDROID_LAB_URL','')
key=os.environ.get('EXPO_PUBLIC_BT_ANDROID_LAB_PUBLISHABLE_KEY','')
if not re.fullmatch(r'http://127\.0\.0\.1:[1-9][0-9]{3,4}',base) or not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{16,}',key):
    sys.exit('Configuración QA local no válida')
http=build_opener(ProxyHandler({}))
def probe(path,payload=None):
    req=Request(base+path,json.dumps(payload).encode() if payload is not None else None,
        {'apikey':key,'Content-Type':'application/json'})
    try: response=http.open(req,timeout=5)
    except HTTPError as err: response=err
    except OSError: sys.exit('Gateway QA local no disponible')
    with response:
        return response.code,response.read(4096)
if probe('/health')[0]!=204 or probe('/auth/v1/health')[0]!=200 or probe('/rest/v1/')[0]!=200:
    sys.exit('Gateway/Auth/REST no están listos')
status,body=probe('/functions/v1/bt-multipunto-documents',{'version':2,'action':'info'})
if status!=403 or b'MP_DENIED' not in body:
    sys.exit('La ruta PDF QA debe estar disponible y denegar el acceso anónimo')
print('PASS gateway/Auth/PostgREST y denegación anónima PDF')
