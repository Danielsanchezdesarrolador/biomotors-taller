"""Focalized privacy review of the pinned previous candidate and revised boundaries."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile

from sql import DELTA, ROOT, install_dependencies, prepare_fixture, verify_recovery

BASE='978bd6768450a9724145b0d420ea8fd47f954b8d'
sample={'kind':'company','name':'Taller Sintético Aurora','legalName':'Aurora Pruebas SpA','rut':'11.111.111-1',
        'trade':'Reparación de vehículos','representative':'Responsable sintético','address':'Calle Sintética 100',
        'commune':'Comuna de prueba','region':'Región de prueba','phone':'+56900000001','email':'lab@example.test',
        'privacyEmail':'','useCommercial':True}
terms_bytes=b'Documento sintetico de validacion. No es un contrato aprobado.'
terms_hash=hashlib.sha256(terms_bytes).hexdigest()

def run(tmp):
    prepare_fixture(tmp)
    from lab import Lab,lit,jb,uid,W,B,U,UB,M,S,SB,SM,EXAMPLE
    def deny(call,reason):
        try:call()
        except RuntimeError as error: assert reason in str(error),(reason,str(error))
        else:raise AssertionError('missing denial: '+reason)

    def install(lab,baseline,before_migration=None):
        install_dependencies(lab,lit,U)
        if before_migration: before_migration()
        lab.raw('UPDATE bt_selfreg_private.control SET admission_enabled=false,review_enabled=false,legal_approved=false')
        for name in ['01_PRIVACY.sql','02_SELFREG_NOTICE.sql']:
            source=(subprocess.check_output(['git','-C',str(ROOT),'show',f'{BASE}:docs/sql/BT_WORKSHOP_PRIVACY_01/{name}'],text=True)
                      if baseline else (DELTA/name).read_text())
            lab.raw(source)

    def save_sql(profile,expected=0):
        return f'SELECT public.bt_privacy_save({lit(W)},{expected},{jb(profile)})'
    def legacy(w=W,different=True):
        name='Nombre sintético legado' if different else sample['name']
        return f"SELECT public.bt_plan04_update_profile({lit(w)},{lit(name)},{lit(sample['email'])},{lit(sample['phone'])},{lit(sample['address'])})"
    key=f"pg_advisory_xact_lock(hashtextextended('bt_workshop:'||{lit(W)}::text,0))"
    pre=f'SELECT {key}; SELECT public.bt_selfreg_list({lit(W)});'
    baseline=Lab()
    try:
        install(baseline, True)
        baseline.q(save_sql(sample))
        # Prepose the exact first locks of the old save. The actual legacy RPC grabs
        # the profile row and waits on the workshop; the actual save then waits on profile.
        a=baseline.start_sql(f"SET deadlock_timeout='300ms';"+baseline.wrapped(
            pre+'SELECT pg_sleep(2);'+save_sql({**sample,'trade':'Nuevo giro sin datos reales'},1),app='old-privacy'))
        baseline.observed('old-privacy','Timeout')
        b=baseline.start_sql(f"SET deadlock_timeout='300ms';"+baseline.wrapped(legacy(),app='old-legacy'))
        baseline.observed('old-legacy','Lock')
        a.wait(timeout=12);b.wait(timeout=12)
        errors=a.stderr.read()+b.stderr.read()
        assert 'deadlock detected' in errors and sorted([a.returncode,b.returncode])[0]==0,errors
    finally:
        baseline.close()

    lab=Lab()
    cases=['Original: deadlock reproducido entre la actualización comercial y la escritura de privacidad']
    def state(**kwargs):return json.loads(lab.q(f'SELECT public.bt_privacy_read({lit(W)})',**kwargs))
    def as_creator(sql,session=S,app='privacy-creator'):
        return lab.wrapped(sql,session=session,app=app).replace('{"session_id":','{"aal":"aal2","session_id":')
    def create(sql,**kw):return lab.raw(as_creator(sql,**kw))
    def draft(s):return json.loads(lab.q(f"SELECT public.bt_privacy_request({lit(W)},{s['revision']},true,{lit(s['previewHash'])})"))
    def approve(rev):return f'SELECT public.bt_privacy_approve_notice({lit(W)},{rev},'+contract+')'
    contract=f"'SYNTHETIC-IMMUTABLE-01','fixture-v1',{lit(terms_hash)}"
    clauses={k:f'Cláusula sintética de {k} para este laboratorio sin datos reales.' for k in ['purpose','providers','transfers','retention','rights']}
    template=f"SELECT public.bt_privacy_approve_template('approved-test',{jb(clauses)})"

    legacy_body={**EXAMPLE,'rut':'12.345.678-5','phone':'+56900000002','email':'legacy@example.test','plate':'QAAB12'}
    def legacy_admission():
        lab.raw(f"UPDATE bt_selfreg_private.control SET admission_enabled=true,legal_approved=true WHERE workshop_id={lit(W)}")
        return lab.submit(lab.issue(),legacy_body)
    legacy_receipts=[]
    try:
        install(lab,False,lambda:legacy_receipts.append(legacy_admission()))
        lab.q(save_sql(sample))
        a=lab.start_sql(lab.wrapped(pre+'SELECT pg_sleep(2);'+save_sql({**sample,'trade':'Giro sintético editado'},1),app='new-privacy'))
        lab.observed('new-privacy','Timeout')
        b=lab.start_sql(lab.wrapped(legacy(),app='new-legacy'))
        lab.observed('new-legacy','Lock')
        assert lab.scalar("wait_event FROM pg_stat_activity WHERE application_name='new-legacy'")=='advisory'
        lab.wait(a);lab.wait(b)
        assert state()['profile']['name']=='Nombre sintético legado' and state()['profile']['trade']=='Giro sintético editado'
        lab.q(save_sql(sample,state()['revision']))
        cases.append('Nuevo orden: el legado espera advisory y ambas escrituras terminan sin perder datos')

        # Contract and role/owner metadata across 7 authenticated and 2 service RPCs.
        assert lab.scalar("""count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
             WHERE n.nspname='public' AND (p.proname LIKE 'bt_privacy_%' OR p.proname IN('bt_selfreg_notice','bt_selfreg_privacy_submit'))
             AND NOT p.prosecdef AND p.proowner='postgres'::regrole AND p.proconfig=ARRAY['search_path=""']
             AND NOT has_function_privilege('anon',p.oid,'EXECUTE')
             AND has_function_privilege('authenticated',p.oid,'EXECUTE')=(p.proname LIKE 'bt_privacy_%')
             AND has_function_privilege('service_role',p.oid,'EXECUTE')=(p.proname NOT LIKE 'bt_privacy_%')""")=='9'
        assert lab.scalar("""count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
             WHERE n.nspname='bt_selfreg_private' AND (p.proname LIKE 'bt_privacy_%' OR p.proname IN('bt_selfreg_notice','bt_selfreg_privacy_submit'))
             AND p.prosecdef AND p.proowner='postgres'::regrole AND p.proconfig=ARRAY['search_path=""']
             AND NOT has_function_privilege('anon',p.oid,'EXECUTE')""")=='9'
        deny(lambda:state(role='anon'),'permission denied')
        deny(lambda:state(role='service_role'),'permission denied')
        deny(lambda:lab.q('SELECT public.bt_selfreg_notice(NULL)'),'permission denied')
        deny(lambda:lab.q('SELECT * FROM bt_selfreg_private.privacy_notices'),'permission denied')
        deny(lambda:lab.q(f'SELECT bt_selfreg_private.privacy_snapshot({lit(W)})'),'permission denied')
        deny(lambda:lab.q(f'SELECT bt_selfreg_private.bt_privacy_read({lit(W)})',user=UB,session=SB),'Workshop manager required')
        deny(lambda:state(user=M,session=SM),'Workshop manager required')
        lab.raw(f"UPDATE public.workshop_memberships SET status='disabled' WHERE user_id={lit(U)}")
        deny(lambda:state(),'Workshop manager required')
        lab.raw(f"UPDATE public.workshop_memberships SET status='active' WHERE user_id={lit(U)}")
        deny(lambda:state(session=uid(99)),'Confirmed live session required')
        deny(lambda:lab.q(template),'PRIVACY_DENIED')
        deny(lambda:lab.raw(lab.wrapped(template,user=UB,session=SB).replace('{"session_id":','{"aal":"aal2","session_id":')),'PRIVACY_DENIED')
        deny(lambda:create(template,session=uid(99)),'Confirmed live session required')
        lab.raw(f"UPDATE auth.sessions SET not_after=clock_timestamp()-interval '1 second' WHERE id={lit(S)}")
        deny(lambda:create(template),'Confirmed live session required')
        lab.raw(f"UPDATE auth.sessions SET not_after=NULL WHERE id={lit(S)}")
        create(template)
        revision=draft(state())['notice']['revision']
        # A valid AAL2 session expires while its command waits for the workshop lock.
        hold=lab.start_sql(f"BEGIN; SET LOCAL application_name='privacy-expiry-hold'; SELECT {key}; SELECT pg_sleep(2); COMMIT;")
        lab.observed('privacy-expiry-hold','Timeout')
        lab.raw(f"UPDATE auth.sessions SET not_after=clock_timestamp()+interval '500 milliseconds' WHERE id={lit(S)}")
        expired=lab.start_sql(as_creator(approve(revision),app='privacy-expiry-creator'))
        lab.observed('privacy-expiry-creator','Lock')
        lab.wait(hold)
        lab.wait(expired,expect_error='PRIVACY_DENIED')
        lab.raw(f"UPDATE auth.sessions SET not_after=NULL WHERE id={lit(S)}")
        assert state()['notice']['status']=='pending'
        create(approve(revision))
        cases.append('9 wrappers y 9 implementaciones, owner/search_path/ACL, roles, revocación y expiración MFA pre y post espera')

        def agree(rev,args=contract):
            return lab.q(f'SELECT public.bt_privacy_accept_terms({lit(W)},{rev},{args})')
        deny(lambda:agree(revision,"'SYNTHETIC-IMMUTABLE-01','fixture-v2',"+lit(terms_hash)),'PRIVACY_CONFLICT')
        deny(lambda:agree(revision,"'SYNTHETIC-IMMUTABLE-01','fixture-v1',"+lit('0'*64)),'PRIVACY_CONFLICT')
        deny(lambda:agree(revision,"'WRONG','fixture-v1',"+lit(terms_hash)),'PRIVACY_CONFLICT')
        assert lab.scalar('count(*) FROM bt_selfreg_private.privacy_terms')=='0'
        agree(revision);agree(revision)
        assert lab.scalar(f"count(*) FROM bt_selfreg_private.privacy_terms WHERE terms_ref='SYNTHETIC-IMMUTABLE-01' AND terms_version='fixture-v1' AND terms_sha256={lit(terms_hash)} AND accepted_by={lit(U)} AND accepted_at IS NOT NULL")=='1'
        deny(lambda:lab.raw("UPDATE bt_selfreg_private.privacy_terms SET terms_sha256=repeat('0',64)"), 'foreign key constraint')
        create(f'SELECT public.bt_privacy_authorize({lit(W)},{revision},true)')
        lab.raw(f"UPDATE bt_selfreg_private.control SET review_enabled=true,admission_enabled=true,legal_approved=true WHERE workshop_id={lit(W)}")
        before=state()
        lab.q(save_sql(sample,before['revision']))
        lab.q(legacy(different=False))
        lab.raw(f"UPDATE bt_platform_private.workshop_profiles SET updated_at=clock_timestamp() WHERE workshop_id={lit(W)}")
        after=state()
        assert before['notice']==after['notice'] and before['revision']==after['revision'] and after['operations']['canAdmit']
        cases.append('Aceptación atada a referencia, versión y SHA-256 e inmutabilidad por FK; no-op y timestamp ajeno no invalidan')

        token=lab.issue()
        n=json.loads(lab.q(f'SELECT public.bt_selfreg_notice({lit(token)})',role='service_role'))
        body={**EXAMPLE,'noticeVersion':n['version']}
        submit=lambda:lab.q(f'SELECT public.bt_selfreg_privacy_submit({lit(token)},{lit(uid(50))},{jb(body)},{lit(n["hash"])})',role='service_role')
        receipt=json.loads(submit())['receipt']
        after_edit=json.loads(lab.q(save_sql({**sample,'address':'Otra calle sintética'},after['revision'])))
        rev2=draft(after_edit)['notice']['revision']
        create(approve(rev2))
        deny(submit,'SELFREG_DISABLED')
        deny(lambda:lab.issue(),'SELFREG_DISABLED')
        read=lambda:json.loads(lab.q(f'SELECT public.bt_selfreg_list({lit(W)})'))
        assert any(row['id']==receipt for row in read()['rows'])
        agree(rev2)
        create(f'SELECT public.bt_privacy_authorize({lit(W)},{rev2},true)')
        lab.raw(f"UPDATE bt_selfreg_private.control SET admission_enabled=false WHERE workshop_id={lit(W)}")
        assert state()['operations']=={'canRead':True,'canReview':True,'canRevoke':True,'canIssue':False,'canAdmit':False}
        deny(lambda:lab.issue(),'SELFREG_DISABLED')
        create(f'SELECT public.bt_privacy_authorize({lit(W)},{rev2},false)')
        assert state()['operations']['canReview'] and not state()['operations']['canAdmit']
        result=json.loads(lab.q(lab.review_sql(receipt,body)))
        assert result['status']=='accepted'
        lid=lab.scalar(f"id FROM bt_selfreg_private.links WHERE token_sha256={lit(token)}")
        lab.q(f'SELECT public.bt_selfreg_revoke({lit(W)},{lit(lid)})')
        assert lab.scalar(f"revoked_at IS NOT NULL FROM bt_selfreg_private.links WHERE id={lit(lid)}")=='t'
        legacy_receipt=legacy_receipts[0]
        inbox=f'bt_selfreg_private.inbox WHERE id={lit(legacy_receipt)}'
        legacy_digest=lab.scalar(f'payload_sha256 FROM {inbox}')
        lab.raw(f"UPDATE bt_selfreg_private.inbox SET payload_sha256=repeat('0',64) WHERE id={lit(legacy_receipt)}")
        deny(lambda:lab.q(lab.review_sql(legacy_receipt,legacy_body)),'SELFREG_NOTICE')
        lab.raw(f'UPDATE bt_selfreg_private.inbox SET payload_sha256={lit(legacy_digest)} WHERE id={lit(legacy_receipt)}')
        assert json.loads(lab.q(lab.review_sql(legacy_receipt,legacy_body)))['status']=='accepted'
        assert {row['id']:row['status'] for row in read()['rows']}=={receipt:'accepted',legacy_receipt:'accepted'}
        assert lab.scalar(f'count(*) FROM bt_selfreg_private.privacy_acceptances WHERE submission_id={lit(legacy_receipt)}')=='0'
        assert lab.scalar('count(*) FROM bt_selfreg_private.outbox')=='0'
        cases.append('Históricos SELFREG y Privacy gestionables con aviso sustituido y admisión OFF; digest legado alterado y emisión rechazados')
        if os.environ.get('BT_PRIVACY_RECOVERY_MODULE'):
            verify_recovery(lab,lit,os.environ['BT_PRIVACY_RECOVERY_MODULE'],deny)
            cases.append('Readback aislado de las 16 tablas con identidad contractual; legado 11/11 y alcance parcial rechazado')
        print(json.dumps({'network':'none','status':'PASS','cases':cases},ensure_ascii=False,indent=2))
    finally:
        lab.close()

with tempfile.TemporaryDirectory(prefix='bt-privacy-review-delta-') as tmp:
    run(Path(tmp))
