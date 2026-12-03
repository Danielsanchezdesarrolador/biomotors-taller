"""Loopback-only QA gateway for the real, local GoTrue and PostgREST fixture."""
import argparse
from http.client import HTTPConnection
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, unquote
import hmac
import os
import re

AUTH_PATHS={'/health','/token','/user','/logout'}
MAX_BODY=1_048_576

def upstream(value):
    p=urlsplit(value)
    if p.scheme!='http' or p.hostname!='127.0.0.1' or not p.port or p.path not in ('','/') or p.query or p.fragment or p.username:
        raise argparse.ArgumentTypeError('El origen QA debe ser http://127.0.0.1:<puerto>')
    return p.port

def handler(auth,rest,key,edge=None):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*_): pass
        def reject(self,status):
            self.send_response(status)
            self.send_header('Cache-Control','no-store')
            self.send_header('Content-Length','0')
            self.end_headers()
        def proxy(self):
            if self.path=='/health':
                return self.reject(204)
            if not hmac.compare_digest(self.headers.get('apikey','').encode(),key):
                return self.reject(401)
            p=urlsplit(self.path)
            if p.scheme or p.netloc or p.fragment or any(char in unquote(p.path) for char in ('\x00','\\','\n','\r')) or \
               any(segment in ('.','..') for segment in unquote(p.path).split('/')):
                return self.reject(400)
            if p.path.startswith('/auth/v1/') and p.path[8:] in AUTH_PATHS:
                target,path=auth,p.path[8:]
            elif p.path.startswith('/rest/v1/'):
                target,path=rest,p.path[8:]
            elif edge and p.path.startswith('/functions/v1/'):
                target,path=edge,p.path
            else:
                return self.reject(404)
            if self.headers.get('Transfer-Encoding'):
                return self.reject(400)
            try:
                size=int(self.headers.get('Content-Length','0'))
            except ValueError:
                return self.reject(400)
            if not 0<=size<=MAX_BODY:
                return self.reject(413)
            headers={k:v for k,v in self.headers.items() if k.lower() in {
                'authorization','content-type','accept','range','prefer','accept-profile','content-profile','x-client-info'}}
            conn=HTTPConnection('127.0.0.1',target,timeout=12)
            try:
                conn.request(self.command,path+('?' + p.query if p.query else ''),self.rfile.read(size),headers)
                response=conn.getresponse()
                data=response.read(24*1024*1024+1)
                if len(data)>24*1024*1024:
                    return self.reject(502)
                self.send_response(response.status)
                for k,v in response.getheaders():
                    if k.lower() in {'content-type','content-range','range-unit','preference-applied','www-authenticate','content-disposition'}:
                        self.send_header(k,v)
                self.send_header('Cache-Control','no-store')
                self.send_header('Content-Length',str(len(data)))
                self.end_headers()
                if self.command!='HEAD':
                    self.wfile.write(data)
            except OSError:
                self.reject(502)
            finally:
                conn.close()
        do_GET=do_POST=do_PATCH=do_PUT=do_DELETE=do_HEAD=proxy
    return Handler

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--port',type=int,default=54321)
    parser.add_argument('--auth',type=upstream,required=True)
    parser.add_argument('--rest',type=upstream,required=True)
    parser.add_argument('--edge',type=upstream)
    args=parser.parse_args()
    key=os.environ.get('EXPO_PUBLIC_BT_ANDROID_LAB_PUBLISHABLE_KEY','')
    if not re.fullmatch(r'sb_publishable_[A-Za-z0-9_-]{16,}',key):
        parser.error('Configura una clave publicable sintética en el entorno local')
    if args.port in (args.auth,args.rest,args.edge) or not 1024<=args.port<=65535:
        parser.error('Puerto local de gateway inválido')
    ThreadingHTTPServer(('127.0.0.1',args.port),handler(args.auth,args.rest,key.encode(),args.edge)).serve_forever()

if __name__=='__main__':
    main()
