"""Loopback bridge for true term and Privacy RPCs in the ephemeral PostgreSQL fixture."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile
from threading import Thread
from pg_terms import ROOT, DOCUMENTS, prepare_fixture, install

VITE = 'http://127.0.0.1:5188'
RC3 = '6442b9c845bc96d94cbdb93857e2b3a32500e7bc:BT-SELFREG-BIOMOTORS-ACTIVATION-01/PLANTILLA_CENTRAL_RC3.json'
RC3_SHA = '01f6d2dee360cb7c8a72a7806f39d63462b38be44eced432a7f6548cb5af3208'
RPCS = {
    'bt_privacy_read': ('w',),
    'bt_privacy_save': ('w', 'expected', 'p'),
    'bt_privacy_request': ('w', 'expected', 'confirmed', 'preview_hash'),
    'bt_pilot_terms_state': ('w',),
    'bt_pilot_terms_accept': ('w', 'offer', 'version', 'terms_sha', 'annex_sha', 'order_sha', 'affirmative', 'authority'),
    'bt_pilot_terms_receipts': ('w',),
    'bt_pilot_terms_receipt': ('w', 'r', 'as_creator'),
}

def test(root):
    prepare_fixture(root)
    from lab import Lab, lit, jb, U, W
    lab = Lab()
    try:
        install(lab)
        def creator(sql):
            return lab.raw(lab.wrapped(sql).replace('{"session_id":','{"aal":"aal2","session_id":'))
        def instruction(value):
            action=value['action']
            if action=='reset':
                lab.raw('''DELETE FROM bt_selfreg_private.privacy_terms;
                DELETE FROM bt_selfreg_private.privacy_notices;
                DELETE FROM bt_selfreg_private.privacy_profile;
                DELETE FROM bt_pilot_terms_private.deliveries;
                DELETE FROM bt_pilot_terms_private.acceptances;
                DELETE FROM bt_pilot_terms_private.controls;
                DELETE FROM bt_pilot_terms_private.offers;''')
                if lab.scalar("count(*) FROM bt_selfreg_private.privacy_templates WHERE version='RC3'")=='0':
                    original=subprocess.check_output(['git','-C',os.environ['BT_SELFREG_REVIEW_REPO'],'cat-file','blob',RC3])
                    if hashlib.sha256(original).hexdigest()!=RC3_SHA:
                        raise ValueError('RC3_INTEGRITY')
                    creator(f"SELECT public.bt_privacy_approve_template('RC3',{jb(json.loads(original))})")
            elif action=='prepare':
                args=','.join(map(lit,(*DOCUMENTS,'authority-fixture-web')))
                creator(f"SELECT public.bt_pilot_terms_publish({lit(W)},NULL,{lit(U)},'fixture-web-v1',{args})")
                lab.raw(f'UPDATE bt_pilot_terms_private.controls SET enforce=true WHERE workshop_id={lit(W)}')
                rev=lab.scalar(f'max(revision) FROM bt_selfreg_private.privacy_notices WHERE workshop_id={lit(W)}')
                creator(f'SELECT public.bt_pilot_terms_approve_notice({lit(W)},{int(rev)})')
            elif action=='deliver':
                row=json.loads(lab.scalar(f'row_to_json(a) FROM bt_pilot_terms_private.acceptances a WHERE workshop_id={lit(W)}'))
                creator(f"SELECT public.bt_pilot_terms_record_delivery({lit(W)},{lit(row['id'])},{lit(row['confirmation_sha'])},'browser-fixture-delivery')")
            else:
                raise ValueError('UNSUPPORTED_INSTRUCTION')
            return {'ok':True}

        def rpc(value):
            name, args=value['name'],value['args']
            order=RPCS[name]
            if args.get('w')!=W or set(args)!=set(order) or args.get('as_creator') is True:
                raise ValueError('ACTOR_SCOPE')
            def param(x):
                if isinstance(x,dict):return jb(x)
                if isinstance(x,bool):return str(x).lower()
                if isinstance(x,int):return str(x)
                if isinstance(x,str):return lit(x)
                raise ValueError('ARGUMENT')
            try:
                response=lab.q(f'SELECT to_jsonb(public.{name}({",".join(param(args[key]) for key in order)}))')
            except RuntimeError:
                return {'data':None,'error':{'code':'42501'}}
            return {'data':json.loads(response),'error':None}

        class Endpoint(BaseHTTPRequestHandler):
            def log_message(self, *args):
                return
            def do_POST(self):
                try:
                    length=int(self.headers.get('Content-Length','0'))
                    if not 0 < length <= 65536:
                        raise ValueError('SIZE')
                    value=json.loads(self.rfile.read(length))
                    if self.path=='/rpc' and self.headers.get('Origin')==VITE:
                        result=rpc(value)
                    elif self.path=='/instruction' and not self.headers.get('Origin'):
                        result=instruction(value)
                    else:
                        raise ValueError('PATH')
                    status=200
                except (ValueError, KeyError, RuntimeError):
                    result={'error':{'code':'FIXTURE_ERROR'}}
                    status=400
                self.send_response(status)
                self.send_header('Access-Control-Allow-Origin',VITE)
                self.send_header('Content-Type','application/json')
                self.end_headers()
                try:
                    self.wfile.write(json.dumps(result).encode())
                except (BrokenPipeError, ConnectionResetError):
                    # The browser can cancel an in-flight request on navigation.
                    pass

        with ThreadingHTTPServer(('127.0.0.1',0),Endpoint) as bridge:
            worker=Thread(target=bridge.serve_forever,daemon=True)
            worker.start()
            env=dict(os.environ,BT_TERMS_PG_FIXTURE='http://127.0.0.1:'+str(bridge.server_port))
            try:
                return subprocess.run(['node',str(ROOT/'tests/pilot-terms/browser.cjs')],env=env).returncode
            finally:
                bridge.shutdown()
                worker.join()
    finally:
        lab.close()

if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='bt-pilot-terms-browser-pg-') as name:
        raise SystemExit(test(Path(name)))
