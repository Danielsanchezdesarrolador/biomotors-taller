"""Only new remittance checks. The baseline setup is reused without its historical suite."""
import hashlib
import json
from pathlib import Path
import tempfile

from pg_terms import DOCUMENTS, PROFILE, SQL, install, must_fail, prepare_fixture

def run(tmp):
    prepare_fixture(tmp)
    from lab import Lab, lit, jb, W, B, U
    lab = Lab()
    scope='contract-fixture-channel'
    evidence='a'*64
    reply='fixture-provider-receipt'
    def creator(sql):
        return lab.raw(lab.wrapped(sql).replace('{"session_id":','{"aal":"aal2","session_id":'))
    def service(sql):
        return lab.q(sql,role='service_role')
    def call(operation,*args):
        return 'SELECT public.bt_pilot_terms_'+operation+'('+','.join(map(lit,args))+')'
    def sign(version, current=None):
        ref='NULL' if current is None else lit(current)
        parts=','.join(map(lit,(*DOCUMENTS,'fixture-approval')))
        offer=creator(f'SELECT public.bt_pilot_terms_publish({lit(W)},{ref},{lit(U)},{lit(version)},{parts})')
        hashes=','.join(lit(hashlib.sha256(doc.encode()).hexdigest()) for doc in DOCUMENTS)
        receipt=lab.q(f'SELECT public.bt_pilot_terms_accept({lit(W)},{lit(offer)},{lit(version)},{hashes},true,true)')
        return offer,receipt
    try:
        install(lab)
        lab.q(f'SELECT public.bt_privacy_save({lit(W)},0,{jb(PROFILE)})')
        first,old=sign('fixture-original')
        lab.raw((SQL/'BT_PILOT_TERMS_01/02_AUTOMATIC_REMITTANCE.sql').read_text())
        assert lab.raw((SQL/'BT_PILOT_TERMS_01/03_VERIFY_CLOSED.sql').read_text())=='PILOT_TERMS_CLOSED'
        assert lab.scalar('count(*) FROM bt_pilot_terms_private.remittances')=='1'
        assert not service(call('claim_remittance',W,scope))
        second,current=sign('fixture-new',first)
        assert lab.scalar('count(*) FROM bt_pilot_terms_private.remittances')=='2'
        lab.raw(f"UPDATE bt_pilot_terms_private.controls SET enforce=true WHERE workshop_id={lit(W)}")
        lab.raw(f"INSERT INTO bt_pilot_terms_private.dispatch_channels VALUES({lit(W)},{lit(scope)},'approved-synthetic-01',true)")
        must_fail(lambda:lab.q(call('claim_remittance',W,scope)),'permission denied')
        must_fail(lambda:creator(call('record_delivery',W,current,evidence,'manual-ref-test')),'permission denied')
        assert not service(call('claim_remittance',B,scope))
        assert not service(call('claim_remittance',W,'wrong-channel'))
        lab.raw(f"UPDATE auth.users SET email='changed@example.test' WHERE id={lit(U)}")
        assert not service(call('claim_remittance',W,scope))
        lab.raw(f"UPDATE auth.users SET email='owner-a@example.com' WHERE id={lit(U)}")
        claim=call('claim_remittance',W,scope)
        # Hold the older fixture job aside to isolate a single actual race.
        lab.raw(f"UPDATE bt_pilot_terms_private.remittances SET state='review',channel={lit(scope)},"
                f" attempt_id=gen_random_uuid(),wire_hash={lit(evidence)} WHERE receipt_id={lit(old)}")
        winner=lab.start_sql(lab.wrapped(claim+'; SELECT pg_sleep(1.2)',role='service_role',app='terms-remit-winner'))
        lab.observed('terms-remit-winner','Timeout')
        assert not service(claim)
        job=json.loads(lab.wait(winner))
        assert not service(claim)
        payload=json.loads(job['wire'])
        assert payload['receiptId']==current and payload['recipient']=='owner-a@example.com'
        assert payload['idempotencyKey']=='bt-contract-'+current
        assert hashlib.sha256(job['wire'].encode()).hexdigest()==job['wireHash']
        assert hashlib.sha256(job['contents'].encode()).hexdigest()==payload['confirmationSha']
        awaiting=json.loads(service(call('uncertain_remittances',W,scope)))
        assert len(awaiting)==1 and awaiting[0]['receiptId']==current
        assert 'recipient' not in awaiting[0] and 'contents' not in awaiting[0]
        event=lambda key,outcome,proof=evidence:call('apply_remittance_event',W,current,scope,job['wireHash'],reply,key,outcome,proof)
        must_fail(lambda:service(event('fixture-event-1','delivered')),'TERMS_ATTEMPT_MISMATCH')
        bind=lambda w,h,provider:call('bind_remittance',w,current,job['attemptId'],scope,h,provider)
        must_fail(lambda:service(bind(B,job['wireHash'],reply)),'TERMS_ATTEMPT_MISMATCH')
        must_fail(lambda:service(bind(W,evidence,reply)),'TERMS_ATTEMPT_MISMATCH')
        service(bind(W,job['wireHash'],reply))
        service(bind(W,job['wireHash'],reply))
        must_fail(lambda:service(bind(W,job['wireHash'],'wrong-provider')),'TERMS_ATTEMPT_MISMATCH')
        binding=json.loads(service(call('remittance_binding',scope,reply)))
        assert binding['fenced'] and binding['jobId']==current and binding['wireHash']==job['wireHash']
        assert lab.scalar('count(*) FROM bt_pilot_terms_private.deliveries')=='0'
        service(event('fixture-event-delay','delayed'))
        assert lab.scalar('count(*) FROM bt_pilot_terms_private.deliveries')=='0'
        assert service(event('fixture-event-1','delivered'))=='t'
        assert service(event('fixture-event-1','delivered'))=='f'
        must_fail(lambda:service(event('fixture-event-1','delivered','b'*64)),'TERMS_EVENT_CONFLICT')
        service(event('fixture-event-late','bounced'))
        assert lab.scalar('count(*) FROM bt_pilot_terms_private.deliveries WHERE recorded_by IS NULL')=='1'
        state=json.loads(lab.q(call('state',W)))
        assert state['receiptId']==current and state['status']=='accepted'
        assert lab.scalar(f'bt_selfreg_private.privacy_ready({lit(W)})')=='f'
        assert lab.scalar('count(*) FROM bt_pilot_terms_private.remittance_events')=='3'
        assert not service(claim)
        print(json.dumps({'status':'PASS','groups':['upgrade and transactional queue','channel and recipient authorization',
          'single fence under two transactions','trusted binding and lost-response reconciliation',
          'authentic-event projection, replay and ordering','ordinary completion and independent SELFREG'],
          'network':'none','transport':'none'},indent=2))
    finally:
        lab.close()

if __name__=='__main__':
    with tempfile.TemporaryDirectory(prefix='bt-terms-remittance-pg-') as tmp:
        run(Path(tmp))
