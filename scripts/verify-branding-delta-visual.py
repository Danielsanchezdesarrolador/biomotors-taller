"""Real synthetic HTTP originals: page geometry, trace/watermark and unchanged grid RGB."""
import os,json
from pathlib import Path
import fitz
p=Path(os.environ.get('BT_BRANDING_DELTA_EVIDENCE','/tmp/bt-branding-delta-evidence'));results=[]
(p/'visual').mkdir(exist_ok=True)
for family in ('quote','multipunto','report','handover'):
 a=fitz.open(p/('with-logo-'+family+'.pdf'));b=fitz.open(p/('without-logo-'+family+'.pdf'))
 assert len(a)==len(b)
 for doc in (a,b):
  assert 'ByteTorque' in ''.join(page.get_text() for page in doc)
  assert all(abs(page.rect.width-595.28)<.01 and abs(page.rect.height-841.89)<.01 for page in doc)
 for label,doc in [('with-logo',a),('without-logo',b)]:doc[0].get_pixmap(matrix=fitz.Matrix(1.3,1.3),alpha=False).save(p/'visual'/(label+'-'+family+'.png'))
 results.append({'family':family,'pages':len(a),'A4':True,'ByteTorquePreserved':True,'noAdditionalPage':True})
a=fitz.open(p/'with-logo-multipunto.pdf');b=fitz.open(p/'without-logo-multipunto.pdf')
clip=fitz.Rect(29,300,566,710);x=a[0].get_pixmap(clip=clip,alpha=False);y=b[0].get_pixmap(clip=clip,alpha=False)
assert x.samples==y.samples,'grid changed'
draft=fitz.open(p/'with-logo-multipunto-draft.pdf');assert 'BORRADOR' in draft[0].get_text() and 'BORRADOR' not in a[0].get_text()
(p/'visual-results.json').write_text(json.dumps({'status':'PASS','samples':results,'gridRGBExact':True,'gridPixelCount':x.width*x.height,'draftWatermarkPreserved':True,'extraLogoPages':0,'visualApproval':'PENDING_OWNER','logoFixture':'Synthetic normalized PNG; not a real commercial logo'},indent=2)+'\n');print('VISUAL_HEADER_GRID_PASS',x.width*x.height)
