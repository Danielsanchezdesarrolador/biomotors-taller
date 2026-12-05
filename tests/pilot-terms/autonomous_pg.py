"""PG17 isolated contract enrollment, worker selection, and reconciliation."""
from pathlib import Path
import hashlib
import json
import re
import os
from runpy import run_path
from copy import deepcopy
import tempfile

from pg_terms import SQL, PROFILE, DOCUMENTS, must_fail, prepare_fixture, install, table


def main(tmp):
    prepare_fixture(tmp)
    from lab import Lab, W, B, U, UB, SB, EXAMPLE, lit, jb, uid

    lab = Lab()
    def read(sql, **kwargs):
        value = lab.q(sql, **kwargs)
        return {'t': True, 'f': False}[value] if value in ('t','f') else json.loads(value or 'null')
    def service(sql):
        return read(sql, role='service_role')
    def creator(sql):
        return lab.raw(lab.wrapped(sql).replace('{"session_id":', '{"aal":"aal2","session_id":'))
    def state(w, **kwargs):
        return read(f'SELECT public.bt_pilot_terms_state({lit(w)})', **kwargs)
    def evidence(label):
        print('PASS', label, flush=True)
    folder = SQL / 'BT_PILOT_TERMS_01'
    production = 'bt-resend-terms-production'
    legacy = 'bt-resend-terms-qa'
    args = ','.join(map(lit, [production, legacy]))
    try:
        install(lab)
        lab.raw('CREATE SCHEMA bt_email_private;')
        lab.raw(table('bt_email_private.control','BT_EMAIL_INTEGRATION_CLOSE_01/01_OUTBOX.sql'))
        lab.raw(table('bt_platform_private.workshop_creation_requests','BT_PLAN_04B_WORKSHOPS_CANDIDATE.sql'))
        commercial = (SQL / 'BT_WORKSHOP_COMMERCIAL_01_INSTALL_GATE4.sql').read_text()
        if lab.scalar("to_regprocedure('bt_commercial_private.plan(uuid)') IS NULL") == 't':
            lab.raw(re.search(r'CREATE FUNCTION bt_commercial_private.plan\(.*?\$\$;', commercial, re.S)[0])
        lab.raw(f"INSERT INTO bt_platform_private.workshop_creation_requests VALUES({lit(uid(55))},{lit(U)},{lit(W)},'{{}}');")
        for file in ('02_AUTOMATIC_REMITTANCE.sql','04_AUTONOMOUS_MULTITENANT.sql','05_GLOBAL_RELEASE.sql'):
            lab.raw((folder / file).read_text())
        assert lab.raw((folder / '06_VERIFY_AUTONOMOUS.sql').read_text()) == 'TERMS_AUTONOMOUS_CATALOG_PASS'
        assert state(W)['status'] == 'off'
        assert state(B,user=UB,session=SB)['status'] == 'off'
        evidence('catalog ACL/RLS; preexisting creation request excluded')

        # Original create RPC with a new confirmed Auth fixture and eligible trial.
        source=(SQL/'BT_PLAN_04B_WORKSHOPS_CANDIDATE.sql').read_text()
        lab.raw((SQL/'BT_PLAN_04A_PERSONAL_ENTITLEMENTS_CANDIDATE.sql').read_text())
        subscriptions=(SQL/'BT_CREATOR_01_PRIVATE_SUBSCRIPTIONS_CANDIDATE.sql').read_text()
        lab.raw(re.search(r'CREATE TABLE IF NOT EXISTS bt_platform_private.subscription_events \(.*?\n\);',subscriptions,re.S)[0])
        lab.raw('CREATE SCHEMA bt_agenda_private;')
        lab.raw(table('bt_agenda_private.rollout','BT_AGENDA_01_CANDIDATE.sql'))
        lab.raw(table('bt_com_private.rollout','BT_COM_01C_REVIEW_LEDGER_CANDIDATE.sql'))
        lab.raw(re.search(r'ALTER TABLE bt_com_private.rollout ADD COLUMN archive_enabled[^;]+;', (SQL/'BT_FINAL_ARCHIVE_CANDIDATE.sql').read_text())[0])
        lab.raw(re.search(r'CREATE FUNCTION bt_platform_private.sync_entitlement\(.*?END \$\$;',source,re.S)[0])
        for name in ['bt_platform_private.configure_pilot','public.bt_plan04_create_workshop']:
            lab.raw(re.search(r'CREATE OR REPLACE FUNCTION '+re.escape(name)+r'\(.*?END \$\$;',commercial,re.S)[0])
        person,session,create_request=uid(26),uid(27),uid(28)
        lab.raw(f"""INSERT INTO auth.users(id,email) VALUES({lit(person)},'new-owner@example.test');
          INSERT INTO auth.sessions VALUES({lit(session)},{lit(person)},NULL);
          INSERT INTO bt_platform_private.account_entitlements(user_id,plan,state,source,expires_at)
          VALUES({lit(person)},'full','active','trial',clock_timestamp()+interval '72 hours');""")
        create=f'SELECT public.bt_plan04_create_workshop({lit("Alta sintética")},{lit(create_request)})'
        created=read(create,user=person,session=session)
        assert created==read(create,user=person,session=session)
        assert state(created['workshopId'],user=person,session=session)['onboarding']=='release_required'
        assert lab.scalar(f"count(*) FROM bt_pilot_terms_private.auto_enrollments WHERE creation_request={lit(create_request)}")=='1'
        evidence('existing create-workshop RPC enrolls confirmed trial holder in the same transaction')
        # Simulate committed creation-request INSERT for two new tenants on the original enrollment trigger.
        C,D=uid(101),uid(102)
        lab.raw(f"""
        INSERT INTO public.workshops(id,name) VALUES({lit(C)},'Sintético C'),({lit(D)},'Sintético D');
        INSERT INTO public.workshop_memberships(workshop_id,user_id,role) VALUES({lit(C)},{lit(U)},'owner'),({lit(D)},{lit(UB)},'owner');
        INSERT INTO bt_platform_private.subscriptions(workshop_id,plan,state,is_lifetime,source)
        VALUES({lit(C)},'full','active',true,'manual'),({lit(D)},'plus','active',true,'manual');
        INSERT INTO bt_platform_private.workshop_creation_requests VALUES
        ({lit(uid(56))},{lit(U)},{lit(C)},'{{}}'),({lit(uid(57))},{lit(UB)},{lit(D)},'{{}}');
        """)
        assert state(C)['onboarding'] == 'release_required'
        must_fail(lambda:lab.q(f"INSERT INTO public.customers(workshop_id,full_name) VALUES({lit(C)},'Sintético')"),'PILOT_TERMS_REQUIRED')
        must_fail(lambda:state(D),'PILOT_TERMS_DENIED')
        hashes = {name:hashlib.sha256(content.encode()).hexdigest() for name,content in zip(('terms','annex','commercial'), DOCUMENTS)}
        publish = lambda version, expected: 'SELECT public.bt_pilot_terms_publish_global_release(' + ','.join([
          lit(version),lit(expected) if expected else 'NULL',*map(lit,DOCUMENTS),jb(hashes),lit('synthetic-approval'), lit('fixture-RC3'),'true']) + ')'
        clauses={key:f'Cláusula sintética RC3 para {key} en el laboratorio aislado.' for key in ['purpose','providers','transfers','retention','rights']}
        creator(f"SELECT public.bt_privacy_approve_template('fixture-RC3',{jb(clauses)})")
        must_fail(lambda:lab.q(publish('fixture-1',None)), 'PRIVACY_DENIED')
        assert creator(publish('fixture-1',None)) == 'fixture-1'
        assert creator(publish('fixture-1',None)) == 'fixture-1'
        must_fail(lambda:lab.raw("UPDATE bt_pilot_terms_private.auto_releases SET terms='altered'"),'TERMS_GLOBAL_RELEASE_IMMUTABLE')
        evidence('creation trigger; pre-offer barrier; AAL2 publication, immutability and tenant denial')
        assert state(C)['onboarding'] == 'profile_required'

        offers=[]
        receipts=[]
        for w, owner, session in [(C,U,None),(D,UB,SB)]:
            actor={} if session is None else {'user':owner,'session':session}
            assert read(f'SELECT public.bt_privacy_save({lit(w)},0,{jb(PROFILE)})',**actor)['complete']
            offer = state(w,**actor)['offer']
            assert offer['id'] == state(w,**actor)['offer']['id']
            sql='SELECT public.bt_pilot_terms_accept('+','.join(map(lit,[w,offer['id'],offer['version'],offer['termsSha'],offer['annexSha'],offer['orderSha']]))+',true,true)'
            receipt=lab.q(sql,**actor)
            assert receipt == lab.q(sql,**actor)
            offers.append(offer)
            receipts.append(receipt)
        assert service(f'SELECT public.bt_pilot_terms_pending_workshops({lit(production)},NULL)') == [C,D]
        assert service(f"SELECT public.bt_pilot_terms_pending_workshops({lit(production)},'owner-b@example.com')") == [D]
        for role in ('anon','authenticated'):
            must_fail(lambda:lab.q(f'SELECT public.bt_pilot_terms_pending_workshops({lit(production)},NULL)',role=role),'permission denied')
            must_fail(lambda:lab.q(f"SELECT public.bt_pilot_terms_binding_any({args},'synthetic')",role=role),'permission denied')
        evidence('two tenants, automatic immutable offers, accept idempotent, backend selection scoped')
        for i,(w,receipt) in enumerate(zip((C,D),receipts)):
            scope = production if i == 0 else legacy
            provider = f'synthetic-provider-{i}'
            if scope==legacy:
                lab.raw(f'UPDATE bt_pilot_terms_private.dispatch_channels SET channel={lit(legacy)} WHERE workshop_id={lit(w)}')
            job=service(f'SELECT public.bt_pilot_terms_claim_remittance_scoped({lit(w)},{lit(scope)},NULL)')
            lab.raw(lab.wrapped('SELECT public.bt_pilot_terms_bind_remittance('+','.join(map(lit,[w,receipt,job['attemptId'],scope,job['wireHash'],provider]))+')',role='service_role'))
            binding=service(f'SELECT public.bt_pilot_terms_binding_any({args},{lit(provider)})')
            assert (binding['channel'],binding['workshopId'],binding['jobId']) == (scope,w,receipt)
            assert service('SELECT public.bt_pilot_terms_apply_remittance_event('+','.join(map(lit,[w,receipt,scope,job['wireHash'],provider,f'evt-{i}','delivered','a'*64]))+')')
        assert service(f'SELECT public.bt_pilot_terms_pending_workshops({lit(production)},NULL)') == []
        assert state(C)['status'] == 'accepted'
        assert lab.scalar(f"documents_enabled AND NOT receipts_enabled FROM bt_email_private.control WHERE workshop_id={lit(C)}") == 't'
        lab.raw(f"UPDATE bt_pilot_terms_private.remittances SET provider_id='synthetic-provider-0' WHERE receipt_id={lit(receipts[1])}")
        assert not lab.q(f"SELECT public.bt_pilot_terms_binding_any({args},'synthetic-provider-0')",role='service_role')
        evidence('persisted association across production and legacy; ambiguity denied; documents only after delivery')

        privacy=read(f'SELECT public.bt_privacy_read({lit(C)})')
        request_notice=f"SELECT public.bt_privacy_request({lit(C)},{privacy['revision']},true,{lit(privacy['previewHash'])})"
        published=read(request_notice)
        assert published['notice']['status']=='approved' and published['technicalAuthorized']
        assert read(request_notice)['notice']['version']==published['notice']['version']
        token=lab.issue(w=C)
        notice=service(f'SELECT public.bt_selfreg_notice({lit(token)})')
        assert notice['hash']==published['notice']['sha256']
        body={**EXAMPLE,'noticeVersion':notice['version']}
        submit=f"SELECT public.bt_selfreg_privacy_submit({lit(token)},{lit(uid(206))},{jb(body)},{lit(notice['hash'])})"
        result=service(submit)
        assert result['status']=='received' and result==service(submit)
        creator(f"SELECT public.bt_privacy_authorize({lit(C)},{published['notice']['revision']},false)")
        must_fail(lambda:read(request_notice),'TERMS_AUTOMATIC_NOTICE_UNAVAILABLE')
        must_fail(lambda:service(f'SELECT public.bt_selfreg_notice({lit(token)})'),'SELFREG_DISABLED')
        evidence('explicit owner notice, idempotent public submission and persistent creator revocation')
        old_rows=lab.scalar('count(*) FROM bt_pilot_terms_private.acceptances')
        assert creator(publish('fixture-2','fixture-1')) == 'fixture-2'
        assert state(C)['offer']['id'] != offers[0]['id']
        assert lab.scalar('count(*) FROM bt_pilot_terms_private.acceptances') == old_rows
        evidence('new release requires explicit acceptance and preserves history')
        module_path=os.environ.get('BT_AUTONOMOUS_RECOVERY_SCOPE')
        if module_path:
            scope=run_path(module_path)
            names=scope['TERMS'] | scope['AUTONOMOUS']
            tables={name:[] for name in scope['PRIVACY']}
            columns={}
            for full in sorted(names):
                schema,name=full.split('.')
                names_sql=lab.raw(f"""SELECT column_name FROM information_schema.columns
                    WHERE table_schema={lit(schema)} AND table_name={lit(name)} AND is_generated='NEVER'
                    ORDER BY ordinal_position""").splitlines()
                columns[full]=names_sql
                fields=','.join(f'{lit(k)},{k}::text' for k in names_sql)
                tables[full]=json.loads(lab.scalar(f"coalesce(jsonb_agg(jsonb_build_object({fields})),'[]') FROM {full}"))
                # PostgreSQL COPY emits t/f for booleans.
                for row in tables[full]:
                    for column in ('active','document_email','selfreg_suspended'):
                        if column in row:
                            row[column]={'true':'t','false':'f'}[row[column]]
            def need(condition, reason):
                if not condition:
                    raise RuntimeError(reason)
            summary=scope['pilot_summary']
            assert len(summary(tables,columns,need))==9
            missing=dict(tables)
            del missing['bt_pilot_terms_private.auto_enrollments']
            must_fail(lambda:summary(missing,columns,need),'PILOT_RECOVERY_AUTONOMOUS_PARTIAL')
            altered=deepcopy(tables)
            for release in altered['bt_pilot_terms_private.auto_releases']:
                release['terms']='altered'
            must_fail(lambda:summary(altered,columns,need),'PILOT_RECOVERY_AUTONOMOUS_OFFER')
            evidence('incremental recovery inventory observes real added tables and rejects omissions and document drift')
    finally:
        lab.close()

if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as directory:
        main(Path(directory))
