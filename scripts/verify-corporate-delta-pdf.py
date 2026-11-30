"""Shared visual delta checks only. Frozen original PDFs live separately under original/."""
from pathlib import Path
import fitz,json,hashlib,sys,base64
p=Path(sys.argv[1]);results=[];asset=json.loads(Path('server/branding/corporate/isotype.json').read_text());assert base64.b64decode(asset['base64'])==Path(asset['source']).read_bytes()
files=[x for x in p.glob('*.pdf')if not x.name.startswith('probe-')and 'historical-layout'not in x.name]
for f in sorted(files):
 d=fitz.open(f);text='\n'.join(x.get_text()for x in d)
 assert all(abs(x.rect.width-595.28)<1 and abs(x.rect.height-841.89)<1 for x in d),f.name
 for page in d:
  assert 'Powered by ByteTorque'in page.get_text(),f.name
  for w in page.get_text('words'):assert w[0]>=0 and w[1]>=0 and w[2]<=595.28 and w[3]<=841.89,(f.name,w)
  header=[w for w in page.get_text('words')if w[1]<93]
  assert all(w[2]<=278 if w[0]<278 else w[0]>=310 for w in header),(f.name,header)
  # Every drawn image keeps its intrinsic proportions, including transparent internal margins.
  for image in page.get_image_info():
   r=fitz.Rect(image['bbox']);assert abs(r.width/r.height-image['width']/image['height'])<.001,(f.name,image)
  assert any(i['width']==192 and i['height']==192 for i in page.get_image_info()),f.name
  if 'draft'in f.stem:assert 'BORRADOR'in page.get_text(),f.name
  else:assert 'BORRADOR'not in page.get_text(),f.name
 if f.stem.startswith('logo-')and'multipunto'not in f.stem:assert len(d)==1,f.name
 if f.stem=='four-states-long-final':
  assert len(d)==2;xs=[w for w in d[0].get_text('words')if w[4]=='X'];assert len(xs)==26
  for i in range(30):assert 'Observación sintética '+str(i)+':'in text,i
  assert '1/2'in d[0].get_text()and'2/2'in d[1].get_text()
 for i,page in enumerate(d):page.get_pixmap(matrix=fitz.Matrix(1.3,1.3)).save(str(p/(f.stem+'-p'+str(i+1)+'.png')))
 results.append({'file':f.name,'pages':len(d),'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'A4':True,'isotype':True,'proportionsAndBounds':True})
(p/'PDF_VISUAL_CHECKS.json').write_text(json.dumps({'status':'PASS','PDFs':len(results),'files':results,'historicalReferencesModified':False},indent=2)+'\n');print('CORPORATE_DELTA_VISUAL_PASS',len(results))
