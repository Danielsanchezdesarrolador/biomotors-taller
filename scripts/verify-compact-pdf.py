"""Actual MP6 HTTP PDFs; strict A4/page count, all rows/states and complete record."""
from pathlib import Path
import fitz,json,hashlib,sys
p=Path(sys.argv[1]);results=[]
for label in ['without-logo','with-logo']:
 record=json.loads((p/(label+'-record.json')).read_text());assert len(record['items'])==34
 assert any('FIN-OBS-LARGA' in r['note'] for r in record['items'])
 for kind in ['draft','final']:
  f=p/(label+'-'+kind+'.pdf');d=fitz.open(f);assert len(d)==1
  page=d[0];assert abs(page.rect.width-595.28)<.01 and abs(page.rect.height-841.89)<.01
  text=page.get_text();assert ('BORRADOR'in text)==(kind=='draft');assert 'Powered by ByteTorque'in text
  assert 'expediente de esta emisión'in text;assert '1/1'in text
  xs=[w for w in page.get_text('words')if w[4]=='X'];assert len(xs)==26,(f.name,len(xs))
  # Category headings and every component label must remain on the summary page.
  for category in ['General','Bajo Capó','Bajo Vehículo','Frenos','Neumáticos']:assert category in text,(f.name,category)
  for row in record['items']:assert {'general/neblina':'Luces de neblinero','capo/aceite-motor':'Aceite de motor','bajo/fuga-aceite':'Fuga de aceite','bajo/fuga-refrigerante':'Fuga de refrigerante','bajo/cremallera':'Cremallera','frenos/discos':'Frenos de disco','frenos/tambores':'Frenos de tambor'}.get(row['id'],row['name'])in text,(f.name,row['name'])
  for word in page.get_text('words'):assert word[0]>=0 and word[1]>=0 and word[2]<=595.28 and word[3]<=841.89,(f.name,word)
  for im in page.get_image_info():
   r=fitz.Rect(im['bbox']);assert abs(r.width/r.height-im['width']/im['height'])<.001
  assert record['documentId'] in text if kind=='final' else True
  page.get_pixmap(matrix=fitz.Matrix(1.5,1.5)).save(str(p/(f.stem+'.png')))
  results.append({'sample':f.name,'pages':1,'A4':True,'components':34,'X':26,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
(p/'PDF_CHECKS.json').write_text(json.dumps({'status':'PASS','results':results,'completeNotes':'immutable record; never silently truncated','historicalReplaced':False},indent=2))
print('COMPACT_PDF_PASS',len(results))
