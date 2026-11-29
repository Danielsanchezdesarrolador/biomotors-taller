"""Strict RGB comparison; always replace the receipt, including failures."""
from pathlib import Path
import os,json,hashlib
from PIL import Image,ImageChops
out=Path(os.environ.get('BT_VISUAL_EVIDENCE','/tmp/bt-visual-evidence'));engine=os.environ.get('BT_VISUAL_BROWSER','chromium')
pairs=[]
for p in sorted(out.glob(engine+'-*-candidate.png')):
 baseline=p.with_name(p.name.replace('-candidate.png','-baseline.png'))
 with Image.open(p) as a,Image.open(baseline) as b:
  same_size=a.size==b.size
  diff=ImageChops.difference(a.convert('RGB'),b.convert('RGB')) if same_size else None
  bbox=diff.getbbox() if diff is not None else None
  equal=same_size and bbox is None
  pixels=sum(v!=(0,0,0) for v in diff.getdata()) if diff is not None else None
 pairs.append({'candidate':p.name,'baseline':baseline.name,'candidateSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'baselineSHA256':hashlib.sha256(baseline.read_bytes()).hexdigest(),'result':'PIXEL_IDENTICAL' if equal else 'FAIL','sameSize':same_size,'bbox':bbox,'differentPixels':pixels})
passed=len(pairs)==24 and all(p['result']=='PIXEL_IDENTICAL' for p in pairs)
(out/(engine+'-parity.json')).write_text(json.dumps({'status':'PASS' if passed else 'FAIL','engine':engine,'method':'Pillow exact decoded RGB pixels, no tolerance/masking/updated goldens','expectedPairs':24,'pairs':pairs},indent=2)+'\n')
assert passed,'R2_EXACT_PIXEL_PARITY_FAIL; see receipt (not a visual acceptance)'
print('R2_EXACT_PIXEL_PARITY_PASS',len(pairs))
