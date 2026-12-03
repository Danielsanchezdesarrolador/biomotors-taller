"""SQL lifecycle and real PostgreSQL dump/restore, in the approved network-none lab."""
import hashlib
import json
import subprocess
from sql_lab import ROOT, Lab, W, U, S, B, UB, SB, uid, lit, jb, check, deny, install, svc, lease

ADDRESS='one@example.com'
DIGEST='a'*64
NOTICE='SELFREG-SYNTHETIC-1'
TERMS='BT-EMAIL-COMMUNICATION-1'
VERIFY=(ROOT/'scripts/backup/verify_email_restore.sql').read_text()


def set_up(lab):
    lab.start()
    install(lab)
    lab.raw(f"""INSERT INTO bt_email_private.control VALUES({lit(W)},true,true),({lit(B)},false,false);
      INSERT INTO public.customers(workshop_id,id,full_name,email,created_by)
      VALUES({lit(W)},{lit(uid(81))},'Persona sintética',{lit(ADDRESS)},{lit(U)});
      INSERT INTO bt_selfreg_private.privacy_notices(workshop_id,revision,version,template_version,snapshot,rendered,
       sha256,status,requested_by,approved_at,approved_by,terms_ref,terms_version,terms_sha256)
      VALUES({lit(W)},1,{lit(NOTICE)},'draft-1','{{}}','Aviso sintético',repeat('a',64),'approved',
       {lit(U)},clock_timestamp(),{lit(U)},'fixture','fixture',repeat('b',64));""")


def challenge(lab, kind, n):
    revision=uid(100+n)
    document=uid(200+n)
    payload=jb({'customer':{'id':uid(81),'email':ADDRESS}})
    lab.raw(f"""INSERT INTO public.quotes VALUES({lit(W)},{lit(revision)},{lit(uid(81))},'issued');
     INSERT INTO public.quote_revisions VALUES({lit(W)},{lit(revision)},{lit(revision)},{payload});""")
    request=('public.bt_email_request_challenge('+','.join(map(lit,[W,revision,document,kind,uid(81),DIGEST,U,S]))+')')
    assert svc(lab,request)=='pending' and svc(lab,request)=='pending'
    return revision,document,request


def certify(lab, challenge_id, expected):
    token_hash=hashlib.sha256(challenge_id.encode()).hexdigest()
    send=f"public.bt_email_challenge_dispatch({lit(challenge_id)},{lit(token_hash)},{lit(ADDRESS)})"
    verify=f"public.bt_email_accept_challenge({lit(token_hash)},'verify',{lit(TERMS)})"
    authorize=verify.replace("'verify'","'authorize'")
    assert svc(lab,send.replace(lit(ADDRESS),"'other@example.com'"))==''
    assert svc(lab,send)
    assert svc(lab,send)==''
    assert svc(lab,authorize)=='unavailable'
    assert svc(lab,verify)==expected
    assert lab.scalar(f"NOT EXISTS(SELECT 1 FROM bt_email_private.recipient_proof p JOIN bt_email_private.recipient_challenge c ON c.mailbox_id=p.mailbox_evidence_id WHERE c.id={lit(challenge_id)})")=='t'
    assert svc(lab,authorize)=='authorized'
    assert svc(lab,authorize)=='authorized'
    assert lab.scalar(f"(SELECT consent_terms FROM bt_email_private.recipient_challenge WHERE id={lit(challenge_id)})")==TERMS


def deliver(lab, revision, document, kind, intent):
    args=','.join(map(lit,[W,revision,document,kind]))
    proof=json.loads(svc(lab,f'public.bt_email_proof({args})'))
    wire=jb({**{k:proof[k] for k in ('proofId','subjectId','noticeVersion','recipient','sourceHash')},'wireHash':'b'*64})
    actor,session=(uid(0),uid(0)) if kind=='registration' else (U,S)
    job=svc(lab,'public.bt_email_enqueue('+','.join(map(lit,[W,intent,actor,session,revision,document,kind]))+','+wire+')')
    assert svc(lab,lease(lab,job))=='t'
    assert svc(lab,f"public.bt_email_ack({lit(job)},repeat('b',64),{lit('provider-'+intent)})")=='t'
    return job


def dump_and_restore(lab):
    archive=subprocess.check_output(['docker','exec',lab.name,'pg_dump','-Fc','-U','postgres','-d','bytetorque'])
    target='email_restore_isolated'
    lab.raw(f'CREATE DATABASE {target}')
    subprocess.run(['docker','exec','-i',lab.name,'pg_restore','--exit-on-error','-U','postgres','-d',target],
                   input=archive,check=True,capture_output=True)
    lab.raw(VERIFY,db=target)
    projection="""SELECT md5(coalesce(jsonb_agg(to_jsonb(r) ORDER BY id),'[]')::text) FROM bt_email_private.recipient_challenge r"""
    assert lab.raw(projection)==lab.raw(projection,db=target)
    corrupt="UPDATE bt_email_private.recipient_challenge SET mailbox_at=mailbox_at-interval '1 second' WHERE consent_id IS NOT NULL"
    lab.raw(corrupt,db=target)
    assert deny(lambda:lab.raw(VERIFY,db=target),'EMAIL_RESTORE_CHALLENGE_SCOPE')
    lab.raw(corrupt.replace("-interval","+interval"),db=target)
    lab.raw(VERIFY,db=target)
    print('DUMP_SHA256',hashlib.sha256(archive).hexdigest(),flush=True)


def run():
    lab=Lab()
    try:
        set_up(lab)
        print(lab.raw('SHOW server_version'),flush=True)
        receipt=lab.submit(lab.issue())
        assert svc(lab,f"public.bt_email_challenge_work({lit(ADDRESS)})")=='[]'
        lab.raw(f"INSERT INTO bt_selfreg_private.privacy_acceptances(workshop_id,submission_id,version,sha256)"
                f" VALUES({lit(W)},{lit(receipt)},{lit(NOTICE)},repeat('a',64));")
        rows=json.loads(svc(lab,f"public.bt_email_challenge_work({lit(ADDRESS)})"))
        assert len(rows)==1 and rows[0]['action']=='challenge'
        intent=rows[0]['id']
        take=f"public.bt_email_claim_receipt({lit(intent)},{lit(ADDRESS)})"
        check(svc(lab,take)=='','SELFREG accepted notice queues once and receipt still requires two proofs')
        certify(lab,intent,'verified_receipt')
        assert svc(lab,take.replace(lit(ADDRESS),"'other@example.com'"))==''
        assert json.loads(svc(lab,take))['revisionId']==receipt and svc(lab,take)==''
        deliver(lab,receipt,receipt,'registration',intent)
        check(svc(lab,f"public.bt_email_complete_receipt({lit(intent)})")=='t' and svc(lab,take)=='',
              'automatic SELFREG receipt is final and cannot be leased again')

        for n,kind in enumerate(['quote','report','handover'],1):
            if n==3:
                lab.raw("UPDATE bt_email_private.recipient_challenge SET dispatched_at=dispatched_at-interval '2 hours' WHERE dispatched_at IS NOT NULL")
            revision,document,request=challenge(lab,kind,n)
            status=f"SELECT public.bt_email_challenge_status({lit(W)},{lit(revision)},{lit(kind)})"
            assert lab.q(status)=='mailbox_pending'
            assert deny(lambda:lab.q(status,user=UB,session=SB),'EMAIL_AUTHORITY_DENIED')
            assert deny(lambda:lab.q('SELECT '+request,role='anon'),'permission denied')
            identifier=lab.scalar(f"(SELECT id FROM bt_email_private.recipient_challenge WHERE document_id={lit(document)})")
            certify(lab,identifier,'verified_'+kind)
            assert lab.q(status)=='mailbox_authorized'
            deliver(lab,revision,document,kind,uid(800+n))
            assert lab.q(status)=='accepted'
            check(True,f'{kind} operator requests, recipient verifies then approves, original dispatch is reconciled')

        revision,document,request=challenge(lab,'quote',4)
        identifier=lab.scalar(f"(SELECT id FROM bt_email_private.recipient_challenge WHERE document_id={lit(document)})")
        lab.raw(f"UPDATE bt_email_private.recipient_challenge SET expires_at=clock_timestamp()-interval '1 second' WHERE id={lit(identifier)}")
        check(svc(lab,f"public.bt_email_challenge_dispatch({lit(identifier)},repeat('c',64),{lit(ADDRESS)})")=='',
              'expired token cannot be armed')
        dump_and_restore(lab)
        check(True,'physical PostgreSQL custom archive restore verified, corrupted linkage detected')
    finally:
        lab.close()


if __name__=='__main__':
    run()
