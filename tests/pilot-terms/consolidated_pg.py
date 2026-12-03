"""Combined candidate on the accredited isolated Privacy / SELFREG fixture."""
import hashlib
import json
import tempfile
import os
import re
import subprocess
from pathlib import Path

import pg_terms
from pg_terms import SQL, ROOT, PROFILE, DOCUMENTS, must_fail, prepare_fixture

VERIFY_EMAIL=(ROOT/'scripts/backup/verify_email_restore.sql').read_text()
VERIFY_PILOT=(ROOT/'scripts/backup/verify_pilot_restore.sql').read_text()


def run(tmp, physical_check=None):
    prepare_fixture(tmp)
    from lab import Lab, lit, jb, W, B, U, UB, SB, uid
    lab=Lab()
    old=pg_terms.install_dependencies
    def dependencies(lab,lit,user):
        old(lab,lit,user)
        source=subprocess.check_output(['git','-C',os.environ['BT_SELFREG_REVIEW_REPO'],'cat-file','blob',
            'b193cc88dabfaeca9e0d3a852826936668d806aa:BT-CLIENT-SELFREG-PREP-02/vendor/commercial.sql']).decode()
        patterns=[r'CREATE TABLE bt_commercial_private.consumption \(.*?\n\);',
            r'CREATE FUNCTION bt_commercial_private.week_start\(.*?\$\$;',
            r'CREATE FUNCTION public.bt_commercial_reserve\(.*?END \$\$;',
            r'CREATE FUNCTION public.bt_commercial_finish\(.*?END \$\$;']
        for pattern in patterns:
            lab.raw(re.search(pattern,source,re.S)[0])
        lab.raw("""REVOKE ALL ON FUNCTION public.bt_commercial_reserve(uuid,text,uuid,uuid,text),
           public.bt_commercial_finish(uuid,uuid,boolean,bytea) FROM PUBLIC,anon,authenticated,service_role;
           GRANT EXECUTE ON FUNCTION public.bt_commercial_reserve(uuid,text,uuid,uuid,text) TO authenticated;
           GRANT EXECUTE ON FUNCTION public.bt_commercial_finish(uuid,uuid,boolean,bytea) TO service_role;""")
    pg_terms.install_dependencies=dependencies
    def creator(sql):
        return lab.raw(lab.wrapped(sql).replace('{"session_id":','{"aal":"aal2","session_id":'))
    def service(sql):
        return lab.q(sql,role='service_role')
    def check(assertion,label):
        assert assertion,label
        print('PASS',label,flush=True)
    try:
        pg_terms.install(lab)
        print(lab.raw('SHOW server_version'),flush=True)
        for file in sorted((SQL/'BT_EMAIL_INTEGRATION_CLOSE_01').glob('[0-9]*.sql')):
            lab.raw(file.read_text())
        lab.raw((SQL/'BT_PILOT_TERMS_01/02_AUTOMATIC_REMITTANCE.sql').read_text())
        # Lift exact deployed dependency definitions into the minimal CP04 fixture.
        agenda=(SQL/'BT_AGENDA_01_CANDIDATE.sql').read_text()
        records=(SQL/'BT_RECORDS_ADMINISTRATION_CANDIDATE.sql').read_text()
        flow=(SQL/'BT_FLOW_FIX_01_CANDIDATE.sql').read_text()
        for ddl,pattern in [(agenda,r'ALTER TABLE public.work_orders ADD COLUMN intake_phase[^;]+;'),
            (records,r'ALTER TABLE public.work_orders ADD COLUMN cancelled_at[^;]+;'),
            (flow,r'ALTER TABLE "public"."inspection_findings" DROP CONSTRAINT "cp04_finding_resolution";\nALTER TABLE[^;]+;')]:
            lab.raw(re.search(pattern,ddl)[0])
        lab.raw((SQL/'BT_MOBILE_CP04_WRITE_CANDIDATE.sql').read_text())
        check(lab.raw((SQL/'BT_PILOT_TERMS_01/03_VERIFY_CLOSED.sql').read_text())=='PILOT_TERMS_CLOSED'
              and lab.scalar("count(*) FROM bt_email_private.control")=='0'
              and lab.scalar("count(*) FROM bt_cp04_write_private.orders WHERE enabled")=='0',
              'all three candidate SQL families install closed in the same database')
        check(lab.scalar("""NOT has_function_privilege('anon','public.bt_pilot_terms_claim_remittance_scoped(uuid,text,text)','EXECUTE')
              AND NOT has_function_privilege('authenticated','public.bt_pilot_terms_claim_remittance_scoped(uuid,text,text)','EXECUTE')
              AND NOT has_function_privilege('anon','public.bt_cp04_write_apply_v1(uuid,uuid,uuid,text,uuid,text,jsonb)','EXECUTE')""")=='t',
              'contract worker and CP04 scope remain separate')
        vehicle,order,customer=uid(203),uid(204),uid(205)
        scope='fixture-terms-channel'
        email='owner-a@example.com'
        lab.raw(f"""INSERT INTO public.customers(workshop_id,id,full_name,email,created_by)
          VALUES({lit(W)},{lit(customer)},'Persona sintética',{lit(email)},{lit(U)});
          INSERT INTO public.vehicles(workshop_id,id,customer_id,make,model,created_by)
          VALUES({lit(W)},{lit(vehicle)},{lit(customer)},'Marca','Modelo',{lit(U)});
          INSERT INTO public.work_orders(workshop_id,id,vehicle_id,complaint,opened_by)
          VALUES({lit(W)},{lit(order)},{lit(vehicle)},'Inspección sintética',{lit(U)});
          SELECT bt_cp04_write_private.set_mode({lit(W)},{lit(order)},true)""")
        lab.q(f'SELECT public.bt_privacy_save({lit(W)},0,{jb(PROFILE)})')
        args=','.join(map(lit,(*DOCUMENTS,'approval-fixture-01')))
        offer=creator(f'SELECT public.bt_pilot_terms_publish({lit(W)},NULL,{lit(U)},\'fixture-pilot\',{args})')
        hashes=','.join(lit(hashlib.sha256(text.encode()).hexdigest()) for text in DOCUMENTS)
        receipt=lab.q(f'SELECT public.bt_pilot_terms_accept({lit(W)},{lit(offer)},\'fixture-pilot\',{hashes},true,true)')
        lab.raw(f"""UPDATE bt_pilot_terms_private.controls SET enforce=true WHERE workshop_id={lit(W)};
           INSERT INTO bt_pilot_terms_private.dispatch_channels VALUES({lit(W)},{lit(scope)},'approved-fixture',true);
           UPDATE bt_platform_private.subscriptions SET plan='plus' WHERE workshop_id={lit(W)};
           INSERT INTO bt_commercial_private.consumption(request_id,workshop_id,actor_id,capability,resource_id,state,
             confirmed_at,plan_at_reservation,session_id)
           SELECT gen_random_uuid(),{lit(W)},{lit(U)},'email',gen_random_uuid(),'confirmed',clock_timestamp(),'plus','fixture'
           FROM generate_series(1,10);""")
        capabilities=json.loads(lab.q(f"SELECT public.bt_cp04_write_capabilities_v1({lit(W)},{lit(order)},{lit(vehicle)})"))
        revision=lab.scalar(f"bt_cp04_write_private.revision({lit(W)},{lit(order)},'general/bajas',"
           f"(SELECT epoch FROM bt_cp04_write_private.orders WHERE order_id={lit(order)}),"
           f"(SELECT updated_at FROM public.work_orders WHERE id={lit(order)}))")
        component='general/bajas'
        operation=uid(809)
        values=[W,order,vehicle,component,operation,revision]
        payload=jb({'kind':'mark','state':'ok','note':'Inspección sintética'})
        apply='SELECT public.bt_cp04_write_apply_v1('+','.join(map(lit,values))+','+payload+')'
        assert capabilities
        must_fail(lambda:lab.q(apply),'PILOT_TERMS_REQUIRED')
        check(lab.scalar("count(*) FROM bt_cp04_write_private.receipts")=='0',
          'contract barrier blocks the versioned mobile/desktop write without committing a receipt')
        claim=lambda w,channel,r:service('SELECT public.bt_pilot_terms_claim_remittance_scoped('+','.join(map(lit,[w,channel,r]))+')')
        assert not claim(W,scope,'different@example.com') and not claim(B,scope,email)
        job=json.loads(claim(W,scope,email))
        assert json.loads(job['wire'])['receiptId']==receipt
        assert lab.scalar(f"bt_email_private.quota({lit(W)},'plus',clock_timestamp())")=='f'
        check(lab.scalar("count(*) FROM bt_commercial_private.consumption")=='10',
              'contractual send reserves independently while documentary Plus quota is full')
        provider='synthetic-contract-provider'
        bind=[W,receipt,job['attemptId'],scope,job['wireHash'],provider]
        service('SELECT public.bt_pilot_terms_bind_remittance('+','.join(map(lit,bind))+')')
        must_fail(lambda:lab.q(apply),'PILOT_TERMS_REQUIRED')
        event=[W,receipt,scope,job['wireHash'],provider,'synthetic-contract-delivered','delivered','b'*64]
        assert service('SELECT public.bt_pilot_terms_apply_remittance_event('+','.join(map(lit,event))+')')=='t'
        written=json.loads(lab.q(apply))
        check(written['status']=='applied' and json.loads(lab.q(apply))==written,
             'verified delivery opens contracted write and mobile receipt stays idempotent')
        must_fail(lambda:lab.q(apply,user=UB,session=SB),'BT_CP04_DENIED')
        check(lab.scalar(f'bt_selfreg_private.privacy_ready({lit(W)})')=='f',
              'verified delivery does not by itself open SELFREG')
        dump=subprocess.check_output(['docker','exec',lab.name,'pg_dump','-Fc','-U','postgres','-d','bytetorque'])
        lab.raw('CREATE DATABASE pilot_restore')
        subprocess.run(['docker','exec','-i',lab.name,'pg_restore','--exit-on-error','-U','postgres','-d','pilot_restore'],
                       input=dump,check=True,capture_output=True)
        if physical_check is not None:
            physical_check(lab,'pilot_restore')
        lab.raw(VERIFY_EMAIL+VERIFY_PILOT,db='pilot_restore')
        lab.raw("UPDATE bt_pilot_terms_private.remittances SET wire_hash=repeat('d',64)",db='pilot_restore')
        must_fail(lambda:lab.raw(VERIFY_PILOT,db='pilot_restore'),'PILOT_RESTORE_TERMS_WIRE')
        print('DUMP_SHA256',hashlib.sha256(dump).hexdigest(),flush=True)
        check(True,'real network-none PostgreSQL restore checks contractual and CP04 receipts and rejects corrupted wire')
    finally:
        pg_terms.install_dependencies=old
        lab.close()


if __name__=='__main__':
    with tempfile.TemporaryDirectory() as tmp:
        run(Path(tmp))
