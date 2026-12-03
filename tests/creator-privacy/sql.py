"""Creator privacy projection and existing mutation readback, on the pinned SELFREG fixture."""
import hashlib
import json
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'privacy'))
from sql import DELTA, ROOT, install_dependencies, prepare_fixture


def run(tmp):
    prepare_fixture(tmp)
    from lab import Lab, lit, jb, W, U, UB, S, SB, uid

    lab = Lab()
    cases = []
    clauses = {k: f'Texto sintético de {k} para una prueba aislada.'
               for k in ('purpose', 'providers', 'transfers', 'retention', 'rights')}
    profile = {
        'kind': 'company', 'name': 'Taller Sintético Creador', 'legalName': 'Razón sintética SpA',
        'rut': '11.111.111-1', 'trade': 'Mecánica sintética', 'representative': 'Persona Sintética',
        'address': 'Calle Sintética 100', 'commune': 'Comuna sintética', 'region': 'Región sintética',
        'phone': '+56900000001', 'email': 'owner@example.test', 'privacyEmail': '', 'useCommercial': True,
    }
    contract_hash = hashlib.sha256(b'Synthetic contract bytes; never a legal document').hexdigest()
    contract = "'CUSTODIA:SINTETICA','v1'," + lit(contract_hash)

    def creator(sql, **identity):
        return lab.raw(lab.wrapped(sql, **identity).replace('{"session_id":', '{"aal":"aal2","session_id":'))

    def read(w='NULL', offset=0, **identity):
        return json.loads(creator(f'SELECT public.bt_creator_privacy_read({w},{offset})', **identity))

    def deny(operation, expected):
        try:
            operation()
        except RuntimeError as error:
            assert expected in str(error), str(error)
        else:
            raise AssertionError(f'Unexpected success for {expected}')

    def draft(state):
        return json.loads(lab.q(f"SELECT public.bt_privacy_request({lit(W)},{state['revision']},true,{lit(state['previewHash'])})"))

    try:
        install_dependencies(lab, lit, U)
        lab.raw('UPDATE bt_selfreg_private.control SET admission_enabled=false,review_enabled=false,legal_approved=false')
        for file in ['01_PRIVACY.sql', '02_SELFREG_NOTICE.sql']:
            lab.raw((DELTA / file).read_text())
        lab.raw((ROOT / 'docs/sql/BT_CREATOR_PRIVACY_01/01_CREATOR_READ.sql').read_text())
        call = 'SELECT public.bt_creator_privacy_read()'
        for role in ('anon', 'service_role'):
            deny(lambda: lab.q(call, role=role), 'permission denied')
        deny(lambda: lab.q(call), 'PRIVACY_DENIED')
        deny(lambda: read(user=UB, session=SB), 'PRIVACY_DENIED')
        deny(lambda: creator('SELECT bt_selfreg_private.bt_creator_privacy_read(NULL,0)', user=UB, session=SB), 'PRIVACY_DENIED')
        deny(lambda: lab.q('SELECT * FROM bt_selfreg_private.privacy_notices'), 'permission denied')
        assert lab.scalar("""count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
        WHERE p.proname='bt_creator_privacy_read'
          AND ((n.nspname='public' AND NOT p.prosecdef) OR (n.nspname='bt_selfreg_private' AND p.prosecdef))
          AND pg_get_userbyid(p.proowner)='postgres' AND 'search_path=""'=ANY(p.proconfig)
          AND has_function_privilege('authenticated',p.oid,'EXECUTE')
          AND NOT has_function_privilege('anon',p.oid,'EXECUTE')
          AND NOT has_function_privilege('service_role',p.oid,'EXECUTE')""") == '2'
        for offset in ('NULL', -1, 1000001):
            deny(lambda: read(offset=offset), 'PRIVACY_PAGE')
        assert read()['template'] == {'version': 'draft-1', 'approved': False, 'approvedAt': None, 'clauses': None}
        cases.append('Wrapper invoker, implementation definer, owner/ACL, Creator AAL2 and input validation')

        state = json.loads(lab.q(f'SELECT public.bt_privacy_save({lit(W)},0,{jb(profile)})'))
        first = draft(state)
        assert first['notice']['status'] == 'pending'
        deny(lambda: creator(f'SELECT public.bt_privacy_approve_notice({lit(W)},1,{contract})'), 'PRIVACY_CONFLICT')
        creator(f"SELECT public.bt_privacy_approve_template('synthetic-v1',{jb(clauses)})")
        state = json.loads(lab.q(f'SELECT public.bt_privacy_read({lit(W)})'))
        revision = draft(state)['notice']['revision']
        assert revision == 2 and read()['template']['clauses'] == clauses
        creator(f'SELECT public.bt_privacy_approve_notice({lit(W)},{revision},{contract})')
        deny(lambda: creator(f'SELECT public.bt_privacy_authorize({lit(W)},{revision},true)'), 'PRIVACY_CONFLICT')
        deny(lambda: lab.q(f"SELECT public.bt_privacy_accept_terms({lit(W)},{revision},'CUSTODIA:SINTETICA','v1',{lit('f'*64)})"), 'PRIVACY_CONFLICT')
        lab.q(f'SELECT public.bt_privacy_accept_terms({lit(W)},{revision},{contract})')
        creator(f'SELECT public.bt_privacy_authorize({lit(W)},{revision},true)')
        details = read(lit(W))
        current, history = details['rows']
        assert current['revision'] == revision and current['latest'] and current['currentProfile']
        assert history['revision'] == 1 and not history['latest'] and not history['templateApproved']
        assert current['termsAccepted'] and current['technicalAuthorized'] and not current['admissionConfigured']
        assert current['termsSha256'] == contract_hash and current['termsRef'] == 'CUSTODIA:SINTETICA'
        creator(f'SELECT public.bt_privacy_authorize({lit(W)},{revision},false)')
        assert not read(lit(W))['rows'][0]['technicalAuthorized']
        cases.append('Real RPC interoperability: draft guard, template, notice, exact contract, authorization and revocation')

        for i in range(50, 75):
            workshop = lit(uid(i))
            lab.raw(f"""INSERT INTO public.workshops(id,name) VALUES({workshop},'Fixture {i}');
            INSERT INTO bt_selfreg_private.privacy_notices
               (workshop_id,revision,version,template_version,snapshot,rendered,sha256,status,requested_at,requested_by)
            VALUES ({workshop},1,'fixture','draft-1','{{"name":"Taller {i}","email":"minimization@example.test"}}',
                'unpublished details','{'0'*64}','pending','2020-01-01T00:00:00Z',{lit(U)});""")
        overview = read()
        page2 = read(offset=25)
        assert overview['hasMore'] and len(overview['rows']) == 25 and len(page2['rows']) == 1 and not page2['hasMore']
        assert len({row['workshopId'] for row in overview['rows'] + page2['rows']}) == 26
        assert read(offset=25) == page2
        for row in overview['rows'] + page2['rows']:
            assert all(row[k] is None for k in ('rendered','termsRef','termsVersion','termsSha256'))
        assert 'minimization@example.test' not in json.dumps(overview)
        assert {row['workshopId'] for row in read(lit(W))['rows']} == {W}
        assert read(lit(uid(99)))['rows'] == []
        assert lab.scalar('count(*) FROM bt_selfreg_private.privacy_notices') == '27'
        assert lab.scalar('count(*) FROM bt_selfreg_private.control WHERE admission_enabled OR outbox_enabled') == '0'
        cases.append('Stable 25+1 pagination, workshop history filtering, overview minimization and gates unchanged')

        lab.raw(f"UPDATE auth.sessions SET not_after=clock_timestamp()-interval '1 second' WHERE id={lit(S)}")
        deny(lambda: read(), 'Confirmed live session required')
        lab.raw(f'DELETE FROM auth.sessions WHERE id={lit(S)}')
        deny(lambda: read(), 'Confirmed live session required')
        cases.append('Expired and revoked Creator sessions denied')
    finally:
        lab.close()
    print(json.dumps({'status':'PASS','network':'none','cases':cases}, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    with tempfile.TemporaryDirectory(prefix='bt-creator-privacy-sql-') as directory:
        run(Path(directory))
