"""Focalized close test over the pinned private PREP fixtures (network-none)."""
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SQL = ROOT / 'docs/sql/BT_EMAIL_INTEGRATION_CLOSE_01'
PREP = Path(os.environ['BT_PREP02'])
ART = Path(os.environ['BT_EMAIL_ARTIFACTS'])
sys.path.insert(0, str(PREP / 'tests'))
from lab import Lab, W, B, U, S, UB, SB, uid, lit, jb
from recovery import canonical, digest, parse_json


def install(lab, verify_original=False, multipunto_history=False):
    source = (PREP / 'vendor/commercial.sql').read_text()
    for pattern in [
        r'CREATE FUNCTION bt_commercial_private.week_start\(.*?\$\$;',
        r'CREATE TABLE bt_commercial_private.consumption \(.*?\n\);',
        r'CREATE FUNCTION public.bt_commercial_reserve\(.*?END \$\$;',
        r'CREATE FUNCTION public.bt_commercial_finish\(.*?END \$\$;',
    ]:
        lab.raw(re.search(pattern, source, re.S)[0])
    lab.raw("""CREATE TABLE public.quotes(workshop_id uuid,id uuid,customer_id uuid NOT NULL,status text NOT NULL,PRIMARY KEY(workshop_id,id));
    CREATE TABLE public.quote_revisions(workshop_id uuid,id uuid,quote_id uuid NOT NULL,PRIMARY KEY(workshop_id,id));
    CREATE TABLE public.work_orders(workshop_id uuid,id uuid,PRIMARY KEY(workshop_id,id));
    REVOKE ALL ON FUNCTION public.bt_commercial_reserve(uuid,text,uuid,uuid,text),public.bt_commercial_finish(uuid,uuid,boolean,bytea)
    FROM PUBLIC,anon,authenticated,service_role;
    GRANT EXECUTE ON FUNCTION public.bt_commercial_reserve(uuid,text,uuid,uuid,text) TO authenticated;
    GRANT EXECUTE ON FUNCTION public.bt_commercial_finish(uuid,uuid,boolean,bytea) TO service_role;""")
    if multipunto_history:
        history=(ROOT/'docs/sql/BT_MULTIPUNTO_FINAL_01B_CANDIDATE.sql').read_text()
        guard=re.search(r"^  guard:='(.*)';$",history,re.M)[1].replace("''","'")
        lab.raw("CREATE SCHEMA bt_multipunto_private;CREATE TABLE bt_multipunto_private.credits(credit_id uuid PRIMARY KEY);")
        for signature in [
            'public.bt_commercial_reserve(uuid,text,uuid,uuid,text)',
            'public.bt_commercial_finish(uuid,uuid,boolean,bytea)',
        ]:
            original=lab.scalar(f'pg_get_functiondef({lit(signature)}::regprocedure)')
            body=json.loads(lab.scalar(f'(SELECT to_json(prosrc) FROM pg_proc WHERE oid={lit(signature)}::regprocedure)'))
            adapted=re.sub(r'\bBEGIN\b',guard,body,count=1)
            assert len(adapted)>len(body) and original.count(body)==1
            lab.raw(original.replace(body,adapted))
    if verify_original:
        lab.raw('BEGIN;' + (SQL / '01_OUTBOX.sql').read_text().removeprefix('-- Laboratory delta. Existing self-registration and invitation workers keep their own queues.\nBEGIN;').rsplit('COMMIT;',1)[0] +
            (ART / 'BT-EMAIL-INTEGRATION-01B/PERSISTENCE_CANDIDATE.sql').read_text().split('BEGIN;',1)[1].rsplit('COMMIT;',1)[0] +
            (ART / 'BT-EMAIL-INTEGRATION-01B/ACL_CHECK.sql').read_text() + 'ROLLBACK;')
        print('PASS 01B original and ACL audit', flush=True)
    definitions = """SELECT string_agg(proacl::text||proowner::text||prosecdef::text||proconfig::text,'|' ORDER BY proname)
    FROM pg_proc WHERE oid IN ('public.bt_commercial_reserve(uuid,text,uuid,uuid,text)'::regprocedure,
    'public.bt_commercial_finish(uuid,uuid,boolean,bytea)'::regprocedure)"""
    before = lab.raw(definitions)
    for file in sorted(SQL.glob('[0-9]*.sql')):
        if file.name.startswith('06_'):
            privacy=(ROOT/'docs/sql/BT_WORKSHOP_PRIVACY_01/01_PRIVACY.sql').read_text()
            begin=privacy.index('CREATE TABLE bt_selfreg_private.privacy_profile')
            end=privacy.index('DO $$ DECLARE name text;',begin)
            lab.raw(privacy[begin:end])
            lab.raw("ALTER TABLE public.quote_revisions ADD COLUMN payload jsonb NOT NULL DEFAULT '{}'::jsonb")
        lab.raw(file.read_text())
    assert before == lab.raw(definitions)


def check(condition, label):
    assert condition, label
    print('PASS', label, flush=True)


def deny(call, code):
    try:
        call()
    except RuntimeError as failure:
        assert code in str(failure), str(failure)
        return True
    return False


def record(lab, number, kind='quote', workshop=W):
    revision = uid(100 + number)
    recipient = 'one@example.com'
    subject = revision if kind == 'registration' else uid(81 if workshop == W else 82)
    if kind == 'registration':
        revision = lab.submit(lab.issue())
        subject = revision
        payload = lab.scalar(f"(SELECT payload->>'noticeVersion' FROM bt_selfreg_private.inbox WHERE id={lit(revision)})")
    else:
        payload = 'fixture-v1'
        lab.raw(f'''INSERT INTO public.quotes VALUES({lit(workshop)},{lit(revision)},{lit(subject)},'issued');
          INSERT INTO public.quote_revisions VALUES({lit(workshop)},{lit(revision)},{lit(revision)});''')
    actor, session = (U, S) if workshop == W else (UB, SB)
    proof = uid(400 + number)
    source_hash = 'a' * 64
    evidence = lab.scalar(f"""jsonb_build_object('workshopId',{lit(workshop)},'revisionId',{lit(revision)},
      'documentId',{lit(revision)},'subjectId',{lit(subject)},'noticeVersion',{lit(payload)},'purpose',
      {lit('registration' if kind=='registration' else 'document')},'recipient',{lit(recipient)},'sourceHash',{lit(source_hash)},
      'mailboxEvidenceId',{lit(uid(900+number*2))},'authorizationEvidenceId',{lit(uid(901+number*2))},
      'verifiedAt',clock_timestamp(),'authorizedAt',clock_timestamp(),'expiresAt',clock_timestamp()+interval '1 hour')""")
    lab.raw(f"SELECT bt_email_private.attach_verified_evidence({lit(proof)},{lit(kind)},{lit(evidence)}::jsonb)")
    envelope = jb(dict(recipient=recipient, sourceHash=source_hash, wireHash='b'*64,
        proofId=proof, subjectId=subject, noticeVersion=payload))
    args = [workshop, uid(600 + number), actor, session, revision, revision, kind]
    enqueue = 'public.bt_email_enqueue(' + ','.join(map(lit,args)) + ',' + envelope + ')'
    return revision, proof, enqueue, svc(lab, enqueue)


def svc(lab, expression, **kwargs):
    return lab.q('SELECT '+expression, role='service_role', **kwargs)


def lease(lab, job):
    identifier = svc(lab, f'public.bt_email_claim({lit(job)})')
    assert identifier
    return f"public.bt_email_fence({lit(job)},{lit(identifier)},repeat('b',64))"


def snapshot(lab):
    tables = {
      'bt_commercial_private.consumption':'request_id',
      'bt_email_private.control':'workshop_id', 'bt_email_private.source':'workshop_id,revision_id,kind',
      'bt_email_private.recipient_proof':'id', 'bt_email_private.outbox':'id',
      'bt_email_private.debit':'job_id', 'bt_email_private.mail_events':'event_id',
      'bt_email_private.resend_events':'event_id',
    }
    query = ';'.join(f"SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY {cols}),'[]'::jsonb) FROM {table} r"
                     for table, cols in tables.items())
    data = lab.raw('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY;'+query+';COMMIT;')
    return dict(zip(tables,map(parse_json,data.splitlines()))), query


def recover(lab):
    target = Lab()
    try:
        target.start()
        install(target)
        data, query = snapshot(lab)
        commands = []
        for table, rows in data.items():
            if not rows:
                continue
            if table == 'bt_commercial_private.consumption':
                rows = [row for row in rows if row['capability']=='email']
                data[table] = rows
            commands.append(f"INSERT INTO {table} SELECT * FROM jsonb_populate_recordset(NULL::{table},{lit(canonical(rows))}::jsonb)")
        # Restore encrypted recovery material in an isolated fixture with all email egress closed.
        sql = ';'.join(commands)
        output = target.raw("BEGIN;"+sql+';'+query+""";
         UPDATE bt_email_private.control SET documents_enabled=false,receipts_enabled=false;
         UPDATE bt_email_private.outbox SET state='queued',lease_id=NULL,lease_until=NULL WHERE state='leased';
         COMMIT;""")
        assert dict(zip(data,map(parse_json,output.splitlines())))==data
        verification = (ROOT / 'scripts/backup/verify_email_restore.sql').read_text()
        target.raw(verification)
        target.raw("UPDATE bt_email_private.resend_events SET wire_hash=repeat('d',64)")
        assert deny(lambda:target.raw(verification),'EMAIL_RESTORE_EVENT')
        target.raw("UPDATE bt_email_private.resend_events e SET wire_hash=o.payload->>'wireHash' FROM bt_email_private.outbox o WHERE o.id=e.job_id")
        after,_ = snapshot(target)
        assert after['bt_email_private.debit']==data['bt_email_private.debit']
        assert after['bt_email_private.resend_events']==data['bt_email_private.resend_events']
        assert all(not row['documents_enabled'] and not row['receipts_enabled'] for row in after['bt_email_private.control'])
        print('RECOVERY_SHA256',json.dumps({t:digest(rows) for t,rows in data.items()},sort_keys=True),flush=True)
        check(True,'incremental restore readback and closed controls, with outbox and event identities preserved')
    finally:
        target.close()


def run():
    lab = Lab()
    try:
        lab.start()
        print(lab.raw('SHOW server_version'),flush=True)
        install(lab, verify_original=True)
        check(lab.scalar("""(SELECT count(*) FROM pg_class WHERE relnamespace='bt_email_private'::regnamespace
          AND relkind='r' AND relrowsecurity AND relforcerowsecurity)""")=='7','RLS and FORCE RLS on seven tables')
        check(lab.scalar("""(SELECT count(*) FROM pg_proc WHERE proname LIKE 'bt_email_%'
          AND has_function_privilege('anon',oid,'execute'))""")=='0','no anonymous EXECUTE')
        check(lab.scalar("""(SELECT count(*) FROM pg_proc WHERE proname LIKE 'bt_email_%'
           AND has_function_privilege('authenticated',oid,'execute'))""")=='1','authenticated has status only')
        check(lab.scalar("NOT has_schema_privilege('service_role','bt_email_private','USAGE')")=='t','no direct Data API service schema access')
        check(svc(lab, f"public.bt_email_proof({lit(W)},{lit(uid(500))},{lit(uid(500))},'quote')")=='','closed by default')
        lab.raw(f"""INSERT INTO bt_email_private.control VALUES({lit(W)},true,true),({lit(B)},true,true);
          INSERT INTO public.customers(workshop_id,id,full_name,email,created_by) VALUES({lit(W)},{lit(uid(81))},'Sintético A','one@example.com',{lit(U)}),
          ({lit(B)},{lit(uid(82))},'Sintético B','one@example.com',{lit(UB)});""")
        rev,proof,enqueue,job=record(lab,1)
        check(svc(lab,enqueue)==job,'same intent reconciles to one queued job')
        check(deny(lambda: lab.q(f"SELECT public.bt_email_status({lit(W)},{lit(rev)},'quote')",user=UB,session=SB),'EMAIL_AUTHORITY_DENIED'),'cross-tenant status denied')
        check(deny(lambda: lab.q(f"SELECT public.bt_commercial_reserve({lit(W)},'email',{lit(rev)},{lit(uid(700))},'')"),'EMAIL_VERIFIED_ENDPOINT_REQUIRED'),'legacy bypass blocked')
        contender=lease(lab,job)
        blocker=lab.start_sql(f"BEGIN;SET LOCAL application_name='email-revoke';UPDATE bt_email_private.recipient_proof SET revoked_at=clock_timestamp() WHERE id={lit(proof)};SELECT pg_sleep(1.25);COMMIT;")
        lab.observed('email-revoke','Timeout')
        waiting=lab.start_sql(lab.wrapped('SELECT '+contender,role='service_role',app='email-fence'))
        lab.observed('email-fence','Lock')
        lab.wait(blocker)
        lab.wait(waiting,expect_error='EMAIL_PROOF_DENIED')
        check(True,'concurrent proof revocation wins against blocked fence and rolls back debit')
        check(lab.scalar(f"NOT EXISTS(SELECT 1 FROM bt_commercial_private.consumption WHERE request_id={lit(job)})")=='t','denied proof uses zero units')
        rev,proof,enqueue,job=record(lab,2,'report')
        check(svc(lab,lease(lab,job))=='t','verified original can cross fence once')
        check(svc(lab,f'public.bt_email_claim({lit(job)})')=='','uncertain after fence cannot send again')
        check(svc(lab,f"public.bt_email_ack({lit(job)},repeat('b',64),'p-1')")=='t','provider acknowledgement satisfies SQL state constraint')
        check(svc(lab,f"public.bt_email_ack({lit(job)},repeat('b',64),'p-1')")=='t','provider acknowledgement replay')
        event=lambda name,state,when: f"public.bt_email_provider_event({lit(name)},'p-1','one@example.com',{lit(state)},{lit(when)},repeat('c',64))"
        delivery=event('msg_synthetic_1','delivered','2026-11-30T19:30:00Z')
        check(svc(lab,delivery)=='recorded' and svc(lab,delivery)=='replay','verified provider event records once')
        check(svc(lab,event('msg_synthetic_2','delayed','2026-11-30T19:00:00Z'))=='recorded','out-of-order event persisted')
        check(lab.q(f"SELECT public.bt_email_status({lit(W)},{lit(rev)},'report')")=='delivered','earlier delay does not regress delivered status')
        check(deny(lambda:svc(lab,delivery.replace("'delivered'","'bounced'")),'EMAIL_EVENT_CONFLICT'),'event identity cannot be rebound')
        check(svc(lab,delivery.replace("'one@example.com'","'other@example.com'"))=='denied','recipient mismatch denied')
        lab.raw(f"""UPDATE bt_platform_private.subscriptions SET plan='plus' WHERE workshop_id={lit(W)};
          INSERT INTO bt_commercial_private.consumption
          (request_id,workshop_id,actor_id,capability,resource_id,state,confirmed_at,plan_at_reservation,session_id)
          SELECT gen_random_uuid(),{lit(W)},{lit(U)},'email',gen_random_uuid(),'confirmed',clock_timestamp(),'plus',{lit(S)}
          FROM generate_series(1,8);""")
        a=record(lab,3,'handover')[3]
        b=record(lab,4,'quote')[3]
        x,y=lease(lab,a),lease(lab,b)
        holder=lab.start_sql(f"BEGIN;SET LOCAL application_name='fixture-lock';SELECT pg_advisory_xact_lock(hashtextextended('bt_workshop:'||{lit(W)},0));SELECT pg_sleep(1.5);COMMIT;")
        lab.observed('fixture-lock','Timeout')
        left=lab.start_sql(lab.wrapped('SELECT '+x,role='service_role',app='email-left'))
        right=lab.start_sql(lab.wrapped('SELECT '+y,role='service_role',app='email-right'))
        lab.observed('email-left','Lock')
        lab.observed('email-right','Lock')
        lab.wait(holder)
        check(sorted([lab.wait(left),lab.wait(right)])==['f','t'],'simultaneous contenders share the tenth Plus unit')
        registered=record(lab,5,'registration')[3]
        receipt=lab.scalar(f"(SELECT document_id FROM bt_email_private.outbox WHERE id={lit(registered)})")
        check(json.loads(svc(lab,f"public.bt_email_intake({lit(W)},{lit(receipt)})"))['recipient']=='one@example.com','committed SELFREG receipt read via service RPC')
        check(svc(lab,f"public.bt_email_intake({lit(B)},{lit(receipt)})")=='','different tenant cannot select receipt')
        check(svc(lab,lease(lab,registered))=='t','receipt survives full documentary quota')
        check(lab.scalar(f"NOT EXISTS(SELECT 1 FROM bt_commercial_private.consumption WHERE request_id={lit(registered)})")=='t','registration uses technical throttle only')
        lab.raw(f"UPDATE bt_platform_private.subscriptions SET plan='basic' WHERE workshop_id={lit(B)}")
        other=record(lab,6,'quote',B)[3]
        check(svc(lab,lease(lab,other))=='f','Basic denied by server fence')
        changed=record(lab,8,'quote')[3]
        paused=lease(lab,changed)
        lab.raw(f"UPDATE public.customers SET email='changed@example.com' WHERE id={lit(uid(81))};")
        lab.raw(f"UPDATE bt_platform_private.subscriptions SET plan='full' WHERE workshop_id={lit(W)}")
        check(deny(lambda:svc(lab,paused),'EMAIL_CONTACT_CHANGED'),'contact changed since proof blocks egress')
        lab.raw(f"UPDATE public.customers SET email='one@example.com' WHERE id={lit(uid(81))};")
        revoked=record(lab,7,'report')[3]
        req=lease(lab,revoked)
        lab.raw(f"DELETE FROM auth.sessions WHERE id={lit(S)}")
        check(svc(lab,req)=='f','session revocation blocks previously queued outbound work')
        recover(lab)
    finally:
        lab.close()


def historical():
    lab=Lab()
    try:
        lab.start()
        install(lab,multipunto_history=True)
        credit=uid(950)
        lab.raw(f'INSERT INTO bt_multipunto_private.credits VALUES({lit(credit)})')
        reserve=f"public.bt_commercial_reserve({lit(W)},'multipunto',{lit(uid(951))},{lit(credit)},repeat('a',64))"
        finish=f"public.bt_commercial_finish({lit(credit)},{lit(U)},false,NULL)"
        check(deny(lambda:lab.q('SELECT '+reserve),'MP_V2_ENDPOINT_REQUIRED'),'historical reserve Multipunto V2 fence preserved')
        check(deny(lambda:svc(lab,finish),'MP_V2_ENDPOINT_REQUIRED'),'historical finish Multipunto V2 fence preserved')
    finally:
        lab.close()


if __name__ == '__main__':
    historical() if sys.argv[1:] == ['--historical-pins'] else run()
