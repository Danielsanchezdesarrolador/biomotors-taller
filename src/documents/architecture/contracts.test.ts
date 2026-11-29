import {describe,it,expect} from 'vitest'
import {readFile} from 'node:fs/promises'
import {laboratoryRequest,historicalDraftPort} from '../../../tests/architecture/legacyPdfAdapter'
import fixture from '../../../tests/architecture/synthetic-worker.json'
import provenance from '../../../tests/architecture/fixture-provenance.json'
import {sha,type MPWorker} from '../../../server/multipunto/protocol'
const worker=fixture as unknown as MPWorker
async function assets(){const files={font:'public/cp05/DejaVuSans.ttf',light:'apps/android/assets/brand/logo-horizontal.png',dark:'apps/android/assets/brand/logo-horizontal-dark.png'};const result={} as Record<keyof typeof files,{bytes:Uint8Array;sha256:string}>;for(const key of Object.keys(files)as (keyof typeof files)[]){const bytes=new Uint8Array(await readFile(files[key]));result[key]={bytes,sha256:await sha(bytes)}}return result}
describe('isolated PDF architecture delegation, historical hashes untouched',()=>{
 it('projects a versioned model and delegates to the exact approved historical draft engine',async()=>{const request=laboratoryRequest(worker);expect(request.model.rows).toHaveLength(34);expect(new Set(request.model.rows.map(x=>x.state)).size).toBe(4);const result=await historicalDraftPort.render(request,await assets());expect(result.sha256).toBe(provenance.draftSHA256);expect(result.bytes).toEqual(new Uint8Array(await readFile('tests/design-studio/assets/multipunto-synthetic.pdf')));expect(result.mode).toBe('draft')})
 it('cannot turn a lab draft into an authorized clean/final request',()=>{expect(()=>laboratoryRequest({...worker,job:{...worker.job,kind:'final'}})).toThrow('LAB_DRAFT_ONLY')})
 it('rejects mutated models before rendering',async()=>{const request=laboratoryRequest(worker);await expect(historicalDraftPort.render({...request,model:{...request.model,plate:'ALTERED'}},await assets())).rejects.toThrow('LAB_MODEL_MISMATCH')})
 it('owns its asynchronous inputs so a later mutation cannot turn a draft into a final or alter bytes',async()=>{const source=structuredClone(worker),request=laboratoryRequest(source),a=await assets();const pending=historicalDraftPort.render(request,a);source.job.kind='final';a.font.bytes.fill(0);const result=await pending;expect(result.mode).toBe('draft');expect(result.sha256).toBe(provenance.draftSHA256)})
 it('rejects altered assets instead of falling back to local bytes',async()=>{const a=await assets();a.font.bytes=new Uint8Array([1]);await expect(historicalDraftPort.render(laboratoryRequest(worker),a)).rejects.toThrow('LAB_ASSET_MISMATCH')})
})
