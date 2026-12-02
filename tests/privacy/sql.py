"""Focused privacy tests on the accredited synthetic SELFREG PG17 fixture."""
import hashlib
import importlib.util
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[2]
REV='b193cc88dabfaeca9e0d3a852826936668d806aa'
PREP='BT-CLIENT-SELFREG-PREP-02'
BASE=ROOT/'docs/sql/BT_CLIENT_SELFREG_INTEGRATION_01'
DELTA=ROOT/'docs/sql/BT_WORKSHOP_PRIVACY_01'

def prepare_fixture(tmp):
    for f in ['tests/lab.py','tests/existing-helpers.sql','vendor/bootstrap.sql','vendor/cp02.sql','vendor/cp03.sql',
              'vendor/inbox_prep01.sql','sql/ADAPTER_CANDIDATE.sql','sql/READ_CANDIDATE.sql']:
        value=subprocess.check_output(['git','-C',os.environ['BT_SELFREG_REVIEW_REPO'],'cat-file','blob',f'{REV}:{PREP}/{f}'])
        if f=='tests/lab.py':
            value=value.replace(b"'sql/OUTBOX_CANDIDATE.sql',",b'')
        path=tmp/f
        path.parent.mkdir(parents=True,exist_ok=True)
        path.write_bytes(value)
    sys.path.insert(0,str(tmp/'tests'))
    import lab
    return lab

def install_dependencies(lab,lit,user):
    lab.start()
    for name in ['04_MANAGER_UI.sql','05_SCOPED_BUDGET.sql']:
        lab.raw((BASE/name).read_text())
    original=(ROOT/'docs/sql/BT_PLAN_04B_WORKSHOPS_CANDIDATE.sql').read_text()
    for pattern in [r'CREATE TABLE bt_platform_private.workshop_profiles \(.*?\n\);',
                    r'CREATE FUNCTION public.bt_plan04_profile\(.*?END \$\$;',
                    r'CREATE FUNCTION public.bt_plan04_update_profile\(.*?END \$\$;']:
        lab.raw(re.search(pattern,original,re.S)[0])
    identity=(ROOT/'docs/sql/BT_CREATOR_01_PRIVATE_SUBSCRIPTIONS_CANDIDATE.sql').read_text()
    lab.raw("CREATE TABLE bt_platform_private.creators(user_id uuid primary key);")
    lab.raw(re.search(r'CREATE OR REPLACE FUNCTION public.bt_creator_is_creator\(\).*?\$fn\$;',identity,re.S)[0])
    lab.raw(f"INSERT INTO bt_platform_private.creators VALUES({lit(user)});")

def verify_recovery(lab,lit,module_path,deny):
    spec=importlib.util.spec_from_file_location('scope',module_path)
    scope=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(scope)
    names=sorted(scope.ALL)
    backup=subprocess.check_output(['docker','exec',lab.name,'pg_dump','-U','postgres','-d','bytetorque',
      '--no-owner','--no-acl','--section=pre-data','--section=data','--strict-names',*['--table='+name for name in names]])
    lab.raw('CREATE DATABASE privacy_recovery')
    lab.raw("CREATE SCHEMA bt_selfreg_private; CREATE SCHEMA auth; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS 'SELECT NULL::uuid';",db='privacy_recovery')
    lab.raw(backup.decode(),db='privacy_recovery')
    def inventory(database, tables):
        fields, rows={},{}
        for name in tables:
            schema,table=name.split('.')
            fields[name]=json.loads(lab.raw(f"SELECT json_agg(column_name ORDER BY ordinal_position) FROM information_schema.columns WHERE table_schema={lit(schema)} AND table_name={lit(table)}",db=database))
            pairs=','.join(f'{lit(column)},{column}::text' for column in fields[name])
            rows[name]=json.loads(lab.raw(f"SELECT coalesce(json_agg(json_build_object({pairs})),'[]') FROM {name}",db=database))
        def need(ok,message):
            if not ok: raise RuntimeError(message)
        return scope.summary(rows,fields,need)
    assert inventory('bytetorque',names)==inventory('privacy_recovery',names)
    assert len(inventory('privacy_recovery',scope.ALL-scope.PRIVACY))==11
    deny(lambda:inventory('privacy_recovery',scope.ALL-{'bt_selfreg_private.privacy_templates'}),
         'SELFREG_PRIVACY_RECOVERY_SCOPE_PARTIAL')

def run(tmp):
    prepare_fixture(tmp)
    from lab import Lab,lit,jb,uid,W,B,U,UB,M,S,SB,SM,EXAMPLE
    lab=Lab()
    cases=[]
    def deny(call,msg):
        try: call()
        except RuntimeError as e: assert msg in str(e),(msg,str(e))
        else: raise AssertionError('EXPECTED_'+msg)
    def state(w=W,**actor):
        return json.loads(lab.q(f'SELECT public.bt_privacy_read({lit(w)})',**actor))
    def save(profile,w=W,expected=0,**actor):
        return json.loads(lab.q(f'SELECT public.bt_privacy_save({lit(w)},{expected},{jb(profile)})',**actor))
    def creator(sql):
        return lab.raw(lab.wrapped(sql).replace('SET LOCAL application_name',
          "SET LOCAL request.jwt.claim.aal='aal2'; SET LOCAL application_name").replace(
          '{"session_id":','{"aal":"aal2","session_id":'))
    def request(s,w=W):
        return json.loads(lab.q(f"SELECT public.bt_privacy_request({lit(w)},{s['revision']},true,{lit(s['previewHash'])})"))
    def install():
        install_dependencies(lab,lit,U)
        deny(lambda:lab.raw((DELTA/'01_PRIVACY.sql').read_text()),'PRIVACY_REQUIRES_CLOSED_SELFREG')
        lab.raw('UPDATE bt_selfreg_private.control SET admission_enabled=false,review_enabled=false,legal_approved=false')
        for f in ['01_PRIVACY.sql','02_SELFREG_NOTICE.sql']: lab.raw((DELTA/f).read_text())

    contract=f"'TERMS-SYNTHETIC','fixture-v1',{lit(hashlib.sha256(b'synthetic contract').hexdigest())}"
    sample={'kind':'company','name':'Taller Sintético Aurora','legalName':'Aurora Pruebas SpA','rut':'11.111.111-1',
       'trade':'Reparación de vehículos','representative':'Persona de Prueba','address':'Calle Sintética 100',
       'commune':'Comuna de prueba','region':'Región de prueba','phone':'+56900000001','email':'LAB@Example.test',
       'privacyEmail':'','useCommercial':True}
    try:
        install()
        assert state()['complete'] is False
        deny(lambda:save({**sample,'rut':'11.111.111-2'}),'PRIVACY_RUT')
        deny(lambda:save({**sample,'email':'inválido'}),'PRIVACY_FIELDS')
        deny(lambda:save(sample,user=M,session=SM),'Workshop manager required')
        deny(lambda:state(B),'Workshop manager required')
        deny(lambda:state(role='anon'),'permission denied')
        deny(lambda:lab.q('SELECT * FROM bt_selfreg_private.privacy_profile',role='service_role'),'permission denied')
        lab.raw(f"UPDATE bt_platform_private.subscriptions SET plan='basic' WHERE workshop_id={lit(W)}")
        s=save(sample)
        assert s==state() and s['complete'] and not s['eligible'] and not s['operations']['canAdmit']
        assert s['profile']['email']=='lab@example.test' and s['profile']['rut']=='11111111-1'
        assert hashlib.sha256(s['preview'].encode()).hexdigest()==s['previewHash']
        deny(lambda:save(sample),'PRIVACY_CONFLICT')
        hold=lab.start_sql(lab.wrapped(f"SELECT pg_advisory_xact_lock(hashtextextended('bt_workshop:'||{lit(W)},0)); SELECT pg_sleep(2)",app='privacy-holder'))
        lab.observed('privacy-holder','Timeout')
        worker=lab.start_sql(lab.wrapped(f"SELECT public.bt_privacy_save({lit(W)},1,{jb({**sample,'address':'Calle Sintética 101'})})",app='privacy-save'))
        lab.observed('privacy-save','Lock')
        lab.wait(hold)
        s=json.loads(lab.wait(worker))
        deny(lambda:request({**s,'previewHash':'0'*64}),'PRIVACY_CONFLICT')
        assert request(s)['notice']['status']=='pending'
        deny(lambda:creator(f"SELECT public.bt_privacy_approve_notice({lit(W)},1,{contract})"),'PRIVACY_CONFLICT')
        cases.append('Closed migration, manager/role/isolation, Basic profile, persistence, normalization, stale revision and preview hash')
        clauses={k:f'Cláusula sintética de {k} para este laboratorio sin datos reales.' for k in ['purpose','providers','transfers','retention','rights']}
        deny(lambda:lab.q(f"SELECT public.bt_privacy_approve_template('approved-1',{jb(clauses)})"),'PRIVACY_DENIED')
        creator(f"SELECT public.bt_privacy_approve_template('approved-1',{jb(clauses)})")
        s=request(state())
        revision=s['notice']['revision']
        assert revision==2 and request(state())['notice']['revision']==revision
        creator(f"SELECT public.bt_privacy_approve_notice({lit(W)},{revision},{contract})")
        assert state()['notice']['status']=='approved' and not state()['operations']['canAdmit']
        deny(lambda:creator(f"SELECT public.bt_privacy_authorize({lit(W)},{revision},true)"),'PRIVACY_CONFLICT')
        lab.q(f"SELECT public.bt_privacy_accept_terms({lit(W)},{revision},{contract})")
        creator(f"SELECT public.bt_privacy_authorize({lit(W)},{revision},true)")
        deny(lambda:lab.issue(),'SELFREG_DISABLED')
        assert lab.scalar('count(*) FROM bt_selfreg_private.control WHERE outbox_enabled OR admission_enabled')=='0'
        cases.append('No approval of draft policy, creator MFA, immutable version/hash and distinct terms/technical/OFF steps')

        lab.raw(f"UPDATE bt_selfreg_private.control SET admission_enabled=true,review_enabled=true,legal_approved=true WHERE workshop_id={lit(W)}")
        deny(lambda:lab.issue(),'CAPABILITY')
        lab.raw(f"UPDATE bt_platform_private.subscriptions SET plan='full' WHERE workshop_id={lit(W)}")
        token=lab.issue()
        def lookup(t=token,role='service_role'):
            return lab.q(f'SELECT public.bt_selfreg_notice({lit(t)})',role=role)
        n=json.loads(lookup())
        assert list(sorted(n))==['hash','name','text','version'] and hashlib.sha256(n['text'].encode()).hexdigest()==n['hash']
        deny(lambda:lookup(role='authenticated'),'permission denied')
        assert lookup('1'*64)==''
        body={**EXAMPLE,'noticeVersion':n['version']}
        rid=uid(57)
        def submit(p,h,r=rid):
            return json.loads(lab.q(f'SELECT public.bt_selfreg_privacy_submit({lit(token)},{lit(r)},{jb(p)},{lit(h)})',role='service_role'))
        deny(lambda:submit(body,'0'*64),'SELFREG_NOTICE_CHANGED')
        deny(lambda:submit({**body,'noticeVersion':'SELFREG-CL-20991231-999'},n['hash']),'SELFREG_NOTICE_CHANGED')
        deny(lambda:lab.submit(token,body),'permission denied')
        receipt=submit(body,n['hash'])['receipt']
        assert submit(body,n['hash'])['receipt']==receipt
        assert lab.scalar('count(*) FROM bt_selfreg_private.privacy_acceptances')=='1'
        assert lab.scalar('uses FROM bt_selfreg_private.links')=='1'
        assert lab.q(f'SELECT public.bt_selfreg_scoped_budget({lit(token)})',role='service_role')=='allowed'
        assert lab.scalar('count(*) FROM bt_selfreg_private.budgets')=='2'
        cases.append('Authorized link lookup, service-role boundary, mismatched notice/hash, single atomic consent and retry; existing budget')
        lab.raw(f"UPDATE public.workshop_memberships SET status='disabled' WHERE user_id={lit(U)}")
        deny(lambda:state(),'Workshop manager required')
        lab.raw(f"UPDATE public.workshop_memberships SET status='active' WHERE user_id={lit(U)}")
        s=save({**sample,'address':'Calle Sintética 102'},expected=2)
        assert not s['operations']['canAdmit']
        deny(lambda:lookup(),'SELFREG_DISABLED')
        new=request(s)['notice']['revision']
        creator(f"SELECT public.bt_privacy_approve_notice({lit(W)},{new},{contract})")
        lab.q(f"SELECT public.bt_privacy_accept_terms({lit(W)},{new},{contract})")
        creator(f"SELECT public.bt_privacy_authorize({lit(W)},{new},true)")
        deny(lambda:submit(body,n['hash'],uid(58)),'SELFREG_NOTICE_CHANGED')
        assert submit(body,n['hash'])['receipt']==receipt
        assert lab.scalar(f"sha256 FROM bt_selfreg_private.privacy_notices WHERE revision={revision}")==n['hash']
        approved=json.loads(lab.q(lab.review_sql(receipt,body=body)))
        assert approved['status']=='accepted'
        assert lab.scalar('count(*) FROM public.vehicles')=='1' and lab.scalar('count(*) FROM public.customers')=='1'
        creator(f"SELECT public.bt_privacy_authorize({lit(W)},{new},false)")
        deny(lambda:lookup(),'SELFREG_DISABLED')
        assert lab.scalar('count(*) FROM bt_selfreg_private.outbox')=='0'
        cases.append('Revoked membership, new revision invalidates active forms, old receipt and CP03 acceptance preserved, technical revocation')
        if os.environ.get('BT_PRIVACY_RECOVERY_MODULE'):
            verify_recovery(lab,lit,os.environ['BT_PRIVACY_RECOVERY_MODULE'],deny)
            cases.append('Synthetic pg_dump and typed readback: 16 tables exact, 11 legacy tables accepted, partial privacy rejected')
        print(json.dumps({'status':'PASS','network':'none','groups':cases},indent=2))
    finally:
        lab.close()

if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='bt-privacy-pg-') as temp:
        run(Path(temp))
