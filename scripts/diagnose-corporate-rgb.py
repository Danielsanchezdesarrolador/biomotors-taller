"""Causal diagnostic only. Never changes references, raster settings, bytes or thresholds."""
from pathlib import Path
import json,hashlib,sys
import fitz,numpy as np
p=Path(sys.argv[1]);original=p/'original';manifest=json.loads((original/'MANIFEST.json').read_text())
for name,digest in manifest.items():assert hashlib.sha256((original/name).read_bytes()).hexdigest()==digest
names={'historical':original/'four-states-historical-layout.pdf','priorCorporate':original/'four-states-long-final.pdf','correctedCorporate':p/'four-states-long-final.pdf'}
clip=fitz.Rect(0,108,595.28,733) # Same protected body rectangle as the original failing test, unchanged.
docs={k:fitz.open(v) for k,v in names.items()}
def pixels(page,rect=None):
 q=page.get_pixmap(matrix=fitz.Matrix(2,2),clip=rect);return np.frombuffer(q.samples,np.uint8).reshape(q.height,q.width,3)
views={k:pixels(d[0],clip)for k,d in docs.items()}
checks={}
for name in ['priorCorporate','correctedCorporate']:
 a,b=views['historical'].astype(int),views[name].astype(int);checks[name]={'differentChannels':int(np.count_nonzero(a!=b)),'differentPixels':int(np.count_nonzero(np.any(a!=b,axis=2))),'maxDelta':int(np.abs(a-b).max()),'strictStatus':'PASS'if np.array_equal(a,b)else'FAIL'}
assert checks['priorCorporate']['differentChannels']==24960 and checks['priorCorporate']['maxDelta']==2
assert checks['correctedCorporate']['differentChannels']==0
paths=lambda page:[{k:v for k,v in d.items()if k not in('seqno','layer')}for d in page.get_drawings()if 108<=d['rect'].y0<714]
words=lambda page:[w[:5]for w in page.get_text('words')if 108<=w[1]<714]
for k in ['priorCorporate','correctedCorporate']:assert paths(docs[k][0])==paths(docs['historical'][0]);assert words(docs[k][0])==words(docs['historical'][0])
# Whole-page measurements also retained: intentional header/footer changes are not globally equal.
full={k:pixels(d[0])for k,d in docs.items()}
whole={k:int(np.count_nonzero(full[k]!=full['historical']))for k in ['priorCorporate','correctedCorporate']}
images={k:[{'xref':r[0],'softMask':r[1],'width':r[2],'height':r[3],'colorSpace':r[5]}for r in d[0].get_images()]for k,d in docs.items()}
probes={}
for mode in ['none','opaque','alpha']:
 d=fitz.open(p/('probe-'+mode+'.pdf'));probes[mode]=pixels(d[0]);assert [{k:v for k,v in x.items()if k!='seqno'}for x in d[0].get_drawings()]==[{k:v for k,v in x.items()if k!='seqno'}for x in fitz.open(p/'probe-none.pdf')[0].get_drawings()]
# Fixed unrelated colored vectors in a standalone diagnostic: not an acceptance mask.
probe={}
for k in ['opaque','alpha']:
 a,b=probes['none'][400:1200,50:1140].astype(int),probes[k][400:1200,50:1140].astype(int);probe[k]={'unrelatedVectorDifferentChannels':int(np.count_nonzero(a!=b)),'maxDelta':int(np.abs(a-b).max())}
assert probe['opaque']['unrelatedVectorDifferentChannels']==0 and probe['alpha']['unrelatedVectorDifferentChannels']>0
for k,d in docs.items():d[0].get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(str(p/('RGB-'+k+'.png')))
receipt={'status':'CAUSE_REPRODUCED_CORRECTION_STRICT_BODY_PASS','engine':fitz.version,'originalManifest':manifest,'protectedRegionUnchanged':list(clip),'comparisons':checks,'wholePageDifferentChannels':whole,'exactBodyVectorsColorsWords':True,'images':images,'minimalProbe':probe,'cause':'MuPDF page transparency compositing: a drawn PNG soft mask invokes alpha blending/rounding for vector pixels elsewhere. Prior Corporate omitted the actual official isotype, leaving no drawn alpha image. Corrected visible official isotype restores the historical compositing path. This is not evidence of a business-state or source RGB change.','tolerance':0,'referenceUpdates':False,'pixelMasks':False,'rasterSettingsChanged':False,'production':False}
(p/'RGB_DIAGNOSIS.json').write_text(json.dumps(receipt,indent=2)+'\n');print(json.dumps({k:receipt[k]for k in['status','engine','comparisons','minimalProbe']},indent=2))
