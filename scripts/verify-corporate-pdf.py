"""Real synthetic PDFs: unchanged MP geometry, exact four-state Xs and full observations."""
from pathlib import Path
import fitz,json,hashlib,sys
import numpy as np
out=Path(sys.argv[1]);results=[]
for p in sorted(out.glob('*.pdf')):
 d=fitz.open(p);text='\n'.join(page.get_text() for page in d)
 assert all(abs(page.rect.width-595.28)<1 and abs(page.rect.height-841.89)<1 for page in d),p.name
 if p.name!='four-states-historical-layout.pdf':
  assert all('Powered by ByteTorque' in page.get_text() for page in d),p.name
  if 'draft' in p.name:assert 'BORRADOR' in text,p.name
  else:assert 'BORRADOR' not in text,p.name
 for page in d:
  for w in page.get_text('words'):assert w[0]>=-1 and w[1]>=-1 and w[2]<=596 and w[3]<=843,(p.name,w)
 d[0].get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(str(out/(p.stem+'-page1.png')))
 results.append({'file':p.name,'pages':len(d),'SHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'A4':True})
a=fitz.open(out/'four-states-long-final.pdf');b=fitz.open(out/'four-states-historical-layout.pdf');clip=fitz.Rect(0,108,595.28,733)
x=np.frombuffer(a[0].get_pixmap(matrix=fitz.Matrix(2,2),clip=clip).samples,dtype=np.uint8);y=np.frombuffer(b[0].get_pixmap(matrix=fitz.Matrix(2,2),clip=clip).samples,dtype=np.uint8)
assert x.shape==y.shape;changed=int(np.count_nonzero(x!=y))
# Preserve strict RGB diagnostic without tolerances or reference updates.
# Compare exact PDF paths/colors and extracted body text positions independently.
paths=lambda page:[{k:v for k,v in d.items() if k not in ('seqno','layer')} for d in page.get_drawings() if 108<=d['rect'].y0<714]
assert paths(a[0])==paths(b[0]),'MP drawing geometry/colors changed'
body=lambda page:[w[:5] for w in page.get_text('words') if 108<=w[1]<714]
assert body(a[0])==body(b[0]),'MP body text positions changed'
xs=[w for w in a[0].get_text('words') if w[4]=='X'];assert len(xs)==26,len(xs)
# Left+right columns: 48/74/100 and 311.64/337.64/363.64. Nine OK, nine attention, eight immediate.
counts=[sum(min(abs(w[0]-v) for v in group)<.1 for w in xs) for group in ([48,311.64,321.64],[74,337.64,347.64],[100,363.64,373.64])];assert counts==[9,9,8],counts
text='\n'.join(p.get_text() for p in a)
for i in range(30):assert 'Observación sintética '+str(i)+':' in text,(i,text)
assert len(a)==2 # A4 summary remains fixed; long single observation fits in coherent annex.
(out/'pdf-geometry-results.json').write_text(json.dumps({'status':'PASS_GEOMETRY_CONTENT','files':results,'strictRGB':{'status':'PASS' if changed==0 else 'FAIL','differentRGBChannels':changed,'maxChannelDelta':int(np.max(np.abs(x.astype(int)-y.astype(int)))),'referencesUpdated':False,'tolerance':0},'MPBodyGeometryColorsText':'PASS','MP34Xs':counts,'unreviewedWithoutX':8,'longObservationSegments':30,'historicalLayoutUnchangedRegion':[0,108,595.28,733]},indent=2)+'\n')
print('CORPORATE_REAL_PDF_GEOMETRY_CONTENT_PASS',len(results),'MP_BODY_RGB_DIFFERENCES',changed)
