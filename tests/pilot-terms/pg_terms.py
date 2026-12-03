"""PG17 isolated terms and Privacy integration. Uses the accredited SELFREG fixture."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
SQL = ROOT / 'docs/sql'
sys.path.insert(0, str(ROOT / 'tests/privacy'))
from sql import prepare_fixture, install_dependencies

TABLES = ['offers', 'controls', 'acceptances', 'deliveries']
DOCUMENTS = ('Contrato y mandato completos del taller sintético.',
             'Anexo de proveedores acotado al entorno de ensayo.',
             'Ficha Full permanente de ejemplo con monto cero.')
PROFILE = {'kind': 'company', 'name': 'Taller Sintético Aurora', 'legalName': 'Aurora Pruebas SpA',
           'rut': '11.111.111-1', 'trade': 'Reparación de vehículos', 'representative': 'Responsable sintético',
           'address': 'Calle Sintética 100', 'commune': 'Comuna de prueba', 'region': 'Región de prueba',
           'phone': '+56900000001', 'email': 'lab@example.test', 'privacyEmail': '', 'useCommercial': True}

def must_fail(action, code):
    try:
        action()
    except RuntimeError as error:
        assert code in str(error), (code, str(error))
    else:
        raise AssertionError('Denial expected: ' + code)

def table(name, source):
    text = (SQL / source).read_text()
    return re.search(r'CREATE TABLE ' + re.escape(name) + r'\s*\(.*?;\n', text, re.S)[0]

def install(lab):
    from lab import lit, U
    raw = lab.raw
    install_dependencies(lab,lit,U)
    raw('UPDATE bt_selfreg_private.control SET admission_enabled=false,review_enabled=false,legal_approved=false')
    for f in ['01_PRIVACY.sql','02_SELFREG_NOTICE.sql']:
        raw((SQL/'BT_WORKSHOP_PRIVACY_01'/f).read_text())
    for f in ['BT_CP04_ORDERS_INSPECTIONS_CANDIDATE.sql','BT_CP05_QUOTES_CANDIDATE.sql','BT_FLOW_LIVE_02_CANDIDATE.sql']:
        raw((SQL/f).read_text())
    raw('CREATE SCHEMA bt_com_private; CREATE SCHEMA bt_multipunto_private;')
    raw(table('bt_com_private.closing_manifests','BT_COM_01C_REVIEW_LEDGER_CANDIDATE.sql'))
    # Genuine MP worker-table columns and constraints. Commercial FK prerequisites
    # are restricted fixture tables; the MP producer stack is not exercised.
    raw('CREATE SCHEMA IF NOT EXISTS bt_commercial_private; CREATE TABLE IF NOT EXISTS bt_commercial_private.consumption(request_id uuid PRIMARY KEY);')
    for name in ['policy','snapshots','credits','jobs']:
        raw(table('bt_multipunto_private.'+name,'BT_MULTIPUNTO_FINAL_01B_CANDIDATE.sql'))
    raw((SQL/'BT_PILOT_TERMS_01/01_CANDIDATE.sql').read_text())

def run(tmp):
    fixture = prepare_fixture(tmp)
    from lab import Lab, lit, jb, uid, W, B, U, UB, M, S, SB, SM
    lab = Lab()
    def raw(sql, **kw):
        return lab.raw(sql, **kw)
    def creator(sql, **kw):
        wrapped = lab.wrapped(sql, app='terms-creator', **kw).replace('{"session_id":','{"aal":"aal2","session_id":')
        return raw(wrapped)
    def state(**kw):
        return json.loads(lab.q(f'SELECT public.bt_pilot_terms_state({lit(W)})', **kw))
    def privacy():
        return json.loads(lab.q(f'SELECT public.bt_privacy_read({lit(W)})'))
    def publish(version, expected='NULL', docs=DOCUMENTS, owner=U):
        args = ','.join(map(lit, (*docs, 'approval-fixture-01')))
        return f'SELECT public.bt_pilot_terms_publish({lit(W)},{expected},{lit(owner)},{lit(version)},{args})'
    def accept(offer, version, affirmative='true', replace_hash=None):
        hashes = [lit(hashlib.sha256(doc.encode()).hexdigest()) for doc in DOCUMENTS]
        if replace_hash:
            hashes[1] = lit(replace_hash)
        return f"SELECT public.bt_pilot_terms_accept({lit(W)},{lit(offer)},{lit(version)},{','.join(hashes)},{affirmative},true)"
    def add_customer(w, name):
        return f"INSERT INTO public.customers(workshop_id,full_name) VALUES({lit(w)},{lit(name)}) RETURNING id"
    def deliver(receipt, evidence='synthetic-confirmation-01'):
        proof = json.loads(creator(f'SELECT public.bt_pilot_terms_receipt({lit(W)},{lit(receipt)},true)'))
        assert hashlib.sha256(proof['contents'].encode()).hexdigest()==proof['sha256']
        assert proof['recipient']=='owner-a@example.com'
        owner_copy=json.loads(lab.q(f'SELECT public.bt_pilot_terms_receipt({lit(W)},{lit(receipt)},false)'))
        assert 'recipient' not in owner_copy and owner_copy['contents']==proof['contents']
        sql = f'SELECT public.bt_pilot_terms_record_delivery({lit(W)},{lit(receipt)},{lit(proof["sha256"])},{lit(evidence)})'
        creator(sql)
        return sql
    results=[]
    try:
        install(lab)
        assert state()['status']=='off'
        assert lab.q(add_customer(W,'Cliente anterior sintético'))
        assert lab.scalar("count(*) FROM pg_trigger WHERE tgname='bt_terms_operational_write'")=='13'
        assert lab.scalar("count(*) FROM pg_class WHERE relnamespace='bt_pilot_terms_private'::regnamespace AND relkind='r' AND relrowsecurity")=='4'
        for role in ('anon','authenticated','service_role'):
            must_fail(lambda:lab.q('SELECT * FROM bt_pilot_terms_private.offers',role=role),'permission denied')
        must_fail(lambda:lab.q(f'SELECT public.bt_pilot_terms_state({lit(W)})',role='anon'),'permission denied')
        results.append('OFF compatible; ACL y RLS de cuatro tablas; 13 triggers instalados')

        assert json.loads(lab.q(f'SELECT public.bt_privacy_save({lit(W)},0,{jb(PROFILE)})'))['complete']
        clauses={key:f'Cláusula sintética RC3 para {key} en el laboratorio aislado.' for key in ['purpose','providers','transfers','retention','rights']}
        creator(f"SELECT public.bt_privacy_approve_template('fixture-RC3',{jb(clauses)})")
        preview=privacy()
        assert 'Aurora' in preview['preview']
        request=f"SELECT public.bt_privacy_request({lit(W)},{preview['revision']},"
        must_fail(lambda:lab.q(request+f"false,{lit(preview['previewHash'])})"),'PRIVACY_CONFLICT')
        notice=json.loads(lab.q(request+f"true,{lit(preview['previewHash'])})"))['notice']
        assert notice['status']=='pending'
        must_fail(lambda:creator(publish('fixture-rc1',docs=('NO PUBLICAR documentos pendientes',*DOCUMENTS[1:]))),'DOCUMENT_INCOMPLETE')
        must_fail(lambda:lab.q(publish('fixture-v1')),'PRIVACY_DENIED')
        first=creator(publish('fixture-v1'))
        assert state()['enforced'] is False
        raw(f'UPDATE bt_pilot_terms_private.controls SET enforce=true WHERE workshop_id={lit(W)}')
        assert state()['offer']['id']==first
        assert lab.q(f'SELECT count(*) FROM public.customers WHERE workshop_id={lit(W)}')=='1'
        must_fail(lambda:lab.q(add_customer(W,'Registro bloqueado sintético')),'PILOT_TERMS_REQUIRED')
        assert lab.q(add_customer(B,'Registro sin contrato obligatorio'),user=UB,session=SB)
        must_fail(lambda:lab.q(f"INSERT INTO public.work_orders(workshop_id,vehicle_id,complaint) VALUES({lit(W)},{lit(uid(200))},'Ingreso sintético')"),'PILOT_TERMS_REQUIRED')
        must_fail(lambda:raw(f"INSERT INTO bt_cp05_private.issue_requests(workshop_id) VALUES({lit(W)})"),'PILOT_TERMS_REQUIRED')
        results.append('Perfil y aviso RC3 sintético confirmados; borrador y Creador sin MFA denegados; directos CP03/CP04/CP05 cerrados por taller')

        creator(f'SELECT public.bt_pilot_terms_approve_notice({lit(W)},{notice["revision"]})')
        approved=privacy()
        ref=approved['notice']['terms_ref']
        assert ref=='pilot-terms:'+first and not approved['termsAccepted']
        legacy=(f'SELECT public.bt_privacy_accept_terms({lit(W)},{notice["revision"]},{lit(ref)},'
                f"'fixture-v1',{lit(approved['notice']['terms_sha256'])})")
        must_fail(lambda:lab.q(legacy),'NOTICE_RECEIPT_REQUIRED')
        must_fail(lambda:lab.q(accept(first,'fixture-v1',affirmative='false')),'AFFIRMATIVE')
        must_fail(lambda:lab.q(accept(first,'fixture-v1',replace_hash='0'*64)),'OFFER_CHANGED')
        assert state(user=M,session=SM)['offer'] is None
        must_fail(lambda:lab.q(accept(first,'fixture-v1'),user=M,session=SM),'DENIED')
        must_fail(lambda:state(user=UB,session=SB),'DENIED')
        results.append('Sin aceptación por carga manual: solo comprobante exacto; matriz de actor, tenant, casilla y huella')

        command=accept(first,'fixture-v1')
        proc=lab.start_sql(lab.wrapped(command+'; SELECT pg_sleep(1)',app='terms-direct-first'))
        lab.observed('terms-direct-first','Timeout')
        competing=lab.start_sql(lab.wrapped(command,app='terms-direct-retry'))
        lab.observed('terms-direct-retry','Lock')
        receipt=lab.wait(competing)
        assert receipt==lab.wait(proc) and state()['receiptId']==receipt
        assert lab.scalar('count(*) FROM bt_pilot_terms_private.acceptances')=='1'
        assert state()['status']=='delivery_pending'
        must_fail(lambda:lab.q(add_customer(W,'Registro antes de remisión')),'PILOT_TERMS_REQUIRED')
        assert not privacy()['termsAccepted']
        sql=deliver(receipt)
        creator(sql)
        assert state()['status']=='accepted' and privacy()['termsAccepted'] and not privacy()['technicalAuthorized']
        assert privacy()['operations']['canAdmit'] is False
        assert lab.q(add_customer(W,'Registro tras aceptación'))
        must_fail(lambda:lab.q(f'SELECT public.bt_pilot_terms_receipt({lit(W)},{lit(receipt)},false)',user=M,session=SM),'DENIED')
        must_fail(lambda:lab.q(f'SELECT public.bt_pilot_terms_receipt({lit(B)},{lit(receipt)},false)',user=UB,session=SB),'DENIED')
        results.append('Dos transacciones/reintento en el mismo recibo, remisión idempotente, vínculo digital y SELFREG cerrado')

        creator(f'SELECT public.bt_privacy_authorize({lit(W)},{notice["revision"]},true)')
        assert privacy()['technicalAuthorized']
        assert lab.scalar(f'bt_selfreg_private.privacy_ready({lit(W)})')=='t'
        second=creator(publish('fixture-v2',lit(first)))
        assert state()['offer']['id']==second
        must_fail(lambda:lab.q(command),'OFFER_CHANGED')
        assert lab.scalar(f'bt_selfreg_private.privacy_ready({lit(W)})')=='f'
        must_fail(lambda:lab.q(add_customer(W,'Registro bloqueado por nueva versión')),'PILOT_TERMS_REQUIRED')
        assert json.loads(lab.q(f'SELECT public.bt_pilot_terms_receipts({lit(W)})'))[0]['id']==receipt
        gate=f"pg_advisory_xact_lock(hashtextextended('bt_workshop:'||{lit(W)}::text,0))"
        suspended=lab.start_sql(f"SET application_name='terms-revocation-lock'; BEGIN; SELECT {gate}; SELECT pg_sleep(1.5); COMMIT;")
        lab.observed('terms-revocation-lock','Timeout')
        stale=lab.start_sql(lab.wrapped(accept(second,'fixture-v2'),app='terms-revoked-waiting'))
        lab.observed('terms-revoked-waiting','Lock')
        raw(f"DELETE FROM auth.sessions WHERE id={lit(S)}")
        lab.wait(suspended)
        lab.wait(stale,expect_error='PILOT_TERMS_DENIED')
        must_fail(lambda:lab.q(accept(second,'fixture-v2')),'DENIED')
        must_fail(lambda:lab.q(add_customer(W,'Revocado sintético')),'DENIED')
        raw(f"INSERT INTO auth.sessions VALUES({lit(S)},{lit(U)},NULL)")
        assert privacy()['notice']['status']=='superseded'
        previous=privacy()
        new_notice=json.loads(lab.q(f"SELECT public.bt_privacy_request({lit(W)},{previous['revision']},true,{lit(previous['previewHash'])})"))['notice']
        assert new_notice['status']=='pending' and new_notice['revision']>notice['revision']
        second_receipt=lab.q(accept(second,'fixture-v2'))
        deliver(second_receipt,'synthetic-confirmation-02')
        creator(f'SELECT public.bt_pilot_terms_approve_notice({lit(W)},{new_notice["revision"]})')
        assert privacy()['termsAccepted'] and not privacy()['technicalAuthorized']
        assert lab.scalar('count(*) FROM bt_selfreg_private.privacy_terms')=='2'
        raw(f'UPDATE bt_selfreg_private.privacy_profile SET revision=revision+1 WHERE workshop_id={lit(W)}')
        must_fail(lambda:lab.q(accept(second,'fixture-v2')),'PROFILE_CHANGED')
        results.append('Revocación sesión, versión material, ficha cambiada, nuevo aviso vinculado, historial recuperable y aviso anterior inhabilitado')

        dump=subprocess.check_output(['docker','exec',lab.name,'pg_dump','-U','postgres','-d','bytetorque',
             '--data-only','--schema=bt_pilot_terms_private'])
        dig=hashlib.sha256(dump).hexdigest()
        def evidence_digest(db):
            joined=[]
            for name in TABLES:
                joined.append(raw(f'SELECT to_jsonb(t)::text FROM bt_pilot_terms_private.{name} t ORDER BY 1',db=db))
            return hashlib.sha256('\n'.join(joined).encode()).hexdigest()
        raw('CREATE DATABASE terms_restore TEMPLATE bytetorque')
        raw('TRUNCATE '+','.join('bt_pilot_terms_private.'+name for name in TABLES),db='terms_restore')
        raw(dump.decode(),db='terms_restore')
        assert evidence_digest('bytetorque')==evidence_digest('terms_restore')
        assert raw('SELECT count(*) FROM bt_pilot_terms_private.deliveries',db='terms_restore')=='2'
        assert raw(f'SELECT bt_selfreg_private.privacy_ready({lit(W)})',db='terms_restore')=='f'
        assert lab.scalar(f"plan='full' AND is_lifetime FROM bt_platform_private.subscriptions WHERE workshop_id={lit(W)}")=='t'
        results.append('Recuperación incremental exacta de las cuatro tablas; plan Full permanente conservado')
        return {'status':'PASS','groups':results,'syntheticDumpSHA256':dig,'network':'none','fixture':fixture.__name__}
    finally:
        lab.close()

if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='bt-terms-pg17-') as name:
        print(json.dumps(run(Path(name)),ensure_ascii=False,indent=2))
