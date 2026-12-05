"""Boot the exact Deno entrypoints with empty, isolated environment and loopback only."""
import os
import subprocess
import tempfile
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENV = {
    'DENO_DIR': os.environ['DENO_DIR'],
    'PATH': os.environ['PATH'],
}
DENO = os.environ.get('BT_DENO_BIN', 'deno')
LOCK = ROOT / 'supabase/functions/_shared/bt-email/deno.lock'
ALLOWED = ['SUPABASE_URL','SUPABASE_ANON_KEY','SUPABASE_SERVICE_ROLE_KEY',
           'BT_RESEND_INGRESS_MODE','BT_RESEND_WEBHOOK_SECRET','BT_RESEND_AUTH_FROM',
           'BT_EMAIL_EVENTS_HOP_SECRET','BT_TERMS_EVENTS_HOP_SECRET','BT_EMAIL_CHALLENGE_FROM',
           'BT_EMAIL_EVENTS_ENABLED','BT_EMAIL_RESEND_KEY',
           'BT_EMAIL_FROM','BT_EMAIL_RECEIPT_WORKER_KEY','BT_EMAIL_ALLOWED_ORIGIN',
           'BT_EMAIL_DISPATCH_ENABLED','BT_EMAIL_AUTOMATION_ENABLED','BT_EMAIL_CHALLENGE_SECRET',
           'BT_EMAIL_VALIDATION_RECIPIENT','BT_EMAIL_LIVE_RECIPIENTS_ENABLED',
           'BT_TERMS_WORKER_SECRET','BT_TERMS_RESEND_KEY','BT_TERMS_RESEND_FROM','BT_TERMS_WORKSHOP_ID',
           'BT_TERMS_DISPATCH_CHANNEL','BT_TERMS_LIVE_RECIPIENTS_ENABLED','BT_TERMS_VALIDATION_RECIPIENT',
           'BT_TERMS_DISPATCH_ENABLED','BT_TERMS_EVENTS_ENABLED']

for name in (os.environ.get('BT_EMAIL_CLOSED_ENTRIES') or 'bt-email-dispatch bt-email-events').split():
    assert name in {'bt-email-dispatch','bt-email-events','bt-email-worker','bt-email-confirm','bt-pilot-terms-worker','bt-pilot-terms-events'}
    entry = (ROOT / f'supabase/functions/{name}/index.ts').as_uri()
    script = f"""const serve=Deno.serve.bind(Deno);
    Deno.serve=(handler)=>serve({{hostname:'127.0.0.1',port:0,onListen:({{port}})=>console.log(port)}},handler);
    await import({entry!r});"""
    bootstrap = tempfile.NamedTemporaryFile(mode='w', suffix='.ts', delete=False)
    with bootstrap:
        bootstrap.write(script)
    process = subprocess.Popen(
        [DENO,'run','--cached-only','--no-config','--node-modules-dir=none',
         f'--lock={LOCK}','--frozen','--allow-net=127.0.0.1',
         '--allow-env='+','.join(ALLOWED), f'--allow-read={ROOT}', bootstrap.name],
        stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,env=ENV,cwd=ROOT)
    try:
        port = process.stdout.readline().strip()
        if not port.isnumeric():
            raise RuntimeError('EDGE_CLOSED_START: ' + process.stderr.read()[:250])
        request = urllib.request.Request('http://127.0.0.1:'+port, data=b'{}',
                                         headers={'content-type':'application/json'})
        try:
            urllib.request.urlopen(request, timeout=3)
        except urllib.error.HTTPError as failure:
            assert failure.code == 503
            assert failure.headers['cache-control'] == 'no-store'
            assert not failure.read()
        else:
            raise AssertionError('EDGE_CLOSED_RESPONSE')
        print('PASS exact Deno entry, HTTP 503 no-store', name)
    finally:
        process.terminate()
        process.wait(timeout=5)
        Path(bootstrap.name).unlink()
