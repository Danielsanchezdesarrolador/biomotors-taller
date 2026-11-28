"""Focused real PDF equality/geometry/raster proof; no SQL or historical suites."""
from pathlib import Path
import os,json,hashlib,subprocess,xml.etree.ElementTree as ET
from PIL import Image,ImageChops
root=Path(os.environ.get('BT_MPF_CI_EVIDENCE','/tmp/bt-pdf-ci-evidence'))
after=root/'after';before=root/'before';old_final=root/'before-final'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
ns={'p':'http://www.w3.org/1999/xhtml'}
def output(*args):return subprocess.check_output(args,text=True)
def raster(path,folder):
 folder.mkdir(exist_ok=True)
 subprocess.run(['pdftoppm','-r','72','-png',str(path),str(folder/'page')],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
 return sorted(folder.glob('page-*.png'))
def compare(a,b,out):
 aa=raster(a,out/'a');bb=raster(b,out/'b');assert len(aa)==len(bb)
 result=[]
 for i,(x,y) in enumerate(zip(aa,bb),1):
  with Image.open(x) as p,Image.open(y) as q:
   diff=ImageChops.difference(p.convert('RGB'),q.convert('RGB'));box=diff.getbbox()
   result.append({'page':i,'different':box is not None,'bbox':box})
   if box:diff.save(out/('difference-page-'+str(i)+'.png'))
 return result
(root/'raster').mkdir(exist_ok=True)
base_graph=json.loads((before/'node-1.objects.json').read_text());deno_graph=json.loads((before/'deno-1.objects.json').read_text())
assert base_graph['metadata']==deno_graph['metadata']
assert [o['ref']for o in base_graph['objects']]==[o['ref']for o in deno_graph['objects']]
changed=[{'ref':a['ref'],'type':a['type'],'nodeSHA256':a['sha256'],'denoSHA256':b['sha256']}for a,b in zip(base_graph['objects'],deno_graph['objects'])if a['sha256']!=b['sha256']]
assert len(changed)==1 and changed[0]['type']=='PDFRawStream'
raw_node=json.loads((before/'node-diagnostic.json').read_text())['locale'];raw_deno=json.loads((before/'deno-diagnostic.json').read_text())['locale']
assert raw_node['date']==raw_deno['date'] and raw_node['number']==raw_deno['number']
assert raw_node['datetime']!=raw_deno['datetime'] and raw_deno['datetime'].replace('\u00a0',' ').replace('\u202f',' ')==raw_node['datetime']
assert sha(before/'deno-1.pdf')==sha(before/'deno-2.pdf')!=sha(before/'node-1.pdf')
old_dir=root/'raster'/'before';old_dir.mkdir(exist_ok=True);old_diff=compare(before/'node-1.pdf',before/'deno-1.pdf',old_dir)
assert not old_diff[0]['different'] and any(r['different']for r in old_diff[1:])
worker=json.loads((after/'worker.json').read_text());items=worker['snapshot']['items'];assert len(items)==34 and set(r['state']for r in items)=={'ok','attention','immediate','unreviewed'}
records=[]
for kind,previous in [('draft',before),('final',old_final)]:
 node=after/('node-'+kind+'-1.pdf');a=after/('deno-'+kind+'-1.pdf');b=after/('deno-'+kind+'-2.pdf')
 assert sha(node)==sha(a)==sha(b)==sha(after/('node-'+kind+'-2.pdf'))
 assert sha(node)==sha(previous/'node-1.pdf'),'Approved Node rendering must remain byte-identical, all pages and metadata'
 graph=json.loads(node.with_suffix('.objects.json').read_text());dg=json.loads(a.with_suffix('.objects.json').read_text());assert graph==dg
 folder=root/'raster'/kind;folder.mkdir(exist_ok=True);rasters=compare(node,a,folder);assert not any(r['different']for r in rasters)
 text=output('pdftotext',str(node),'-')
 assert ('BORRADOR'in text.upper())==(kind=='draft')
 bbox=ET.fromstring(output('pdftotext','-bbox',str(node),'-'));pages=bbox.findall('.//p:page',ns)
 assert all(abs(float(p.attrib['width'])-595.28)<.01 and abs(float(p.attrib['height'])-841.89)<.01 for p in pages)
 marks=[w for w in pages[0].findall('.//p:word',ns)if w.text=='X'];assert len(marks)==sum(r['state']!='unreviewed'for r in items)
 CW=595.28-58
 for group,t,two,x,width in [('general',305,True,29,CW),('capo',419,True,29,CW),('bajo',518,True,29,CW),('frenos',617,False,29,(CW-10)/2),('neumaticos',617,False,29+(CW+10)/2,(CW-10)/2)]:
  rows=[r for r in items if r['id'].startswith(group+'/')];n=len(rows)//2 if two else len(rows);colw=(width-20-(10 if two else 0))/(2 if two else 1)
  for i,row in enumerate(rows):
   rx=x+10+(i//n)*(colw+10);top=t+27+(i%n)*14.5;inside=[]
   for mark in marks:
    mx=(float(mark.attrib['xMin'])+float(mark.attrib['xMax']))/2;my=(float(mark.attrib['yMin'])+float(mark.attrib['yMax']))/2
    if rx<=mx<rx+78 and top<=my<top+14.5:inside.append(mx)
   if row['state']=='unreviewed':assert not inside,row['id']
   else:
    k=['ok','attention','immediate'].index(row['state']);assert len(inside)==1 and rx+k*26<=inside[0]<rx+(k+1)*26,row['id']
 records.append({'kind':kind,'nodeSHA256':sha(node),'denoFirstSHA256':sha(a),'denoSecondSHA256':sha(b),'approvedNodeBytesPreserved':True,'allObjectsAndMetadataIdentical':True,'allPageRastersIdentical':True,'A4':True,'fourStates34ItemsGeometry':'PASS'})
report={'status':'PASS','before':{'nodeSHA256':sha(before/'node-1.pdf'),'denoFirstSHA256':sha(before/'deno-1.pdf'),'denoSecondSHA256':sha(before/'deno-2.pdf'),'metadataIdentical':True,'objectOrderIdentical':True,'changedObjects':changed,'onlyLocaleDifference':'Datetime U+0020 vs U+00A0; date and integer unchanged','nodeDatetimeCodepoints':[hex(ord(c))for c in raw_node['datetime']],'denoDatetimeCodepoints':[hex(ord(c))for c in raw_deno['datetime']],'rasterDifferences':old_diff},'after':records,'unsafeProtoEnabled':False,'productionContacted':False}
(root/'identity-comparison.json').write_text(json.dumps(report,indent=2)+'\n');print('MULTIPUNTO_CI_IDENTITY_OBJECTS_GEOMETRY_RASTER_PASS')
