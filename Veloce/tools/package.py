"""Generate repeatable delivery packages. Run from the project directory."""
import gzip,json,zipfile
from pathlib import Path
def files(*roots):
 for root in roots:
  p=Path(root)
  for f in sorted(p.rglob('*')) if p.is_dir() else [p]:
   if f.is_file() and not any(s.startswith('.') for s in f.parts) and '__pycache__' not in f.parts:
    yield f
def bundle(name,paths):
 with zipfile.ZipFile(name,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
  for f in paths:z.write(f)
 with zipfile.ZipFile(name) as z:assert z.testzip() is None
 print(name,Path(name).stat().st_size)
web=[f for f in files('index.html','js','css','assets','vendor')
 if 'renders' not in f.parts and 'exporters' not in f.parts and f.name!='TextureUtils.js']
initial=[f for f in web if 'parts' not in f.parts and f.suffix!='.txt' and f.name not in ['LICENSE','opera.jpg','forgiata.jpg','turbine.jpg']]
ref=initial+list(files('assets/parts/wheels-forgiata.glb','assets/parts/front-splitter.glb','assets/parts/rear-wing-fixed.glb','assets/forgiata.jpg','assets/opera.jpg','assets/turbine.jpg'))
lines=['# VÉLOCE file sizes','','Gzip values assume each file is compressed separately at level 9. Actual transfer sizes depend on the static host. The initial set includes the poster and excludes the delayed wing preload. The reference set includes wheel thumbnails and the three alternative assemblies.','','| Group or path | Bytes | Gzip bytes |','| --- | ---: | ---: |']
for title,paths in [('Initial',initial),('Reference build',ref),('All runtime files',web)]+[(str(f),[f]) for f in web]:
 data=[f.read_bytes() for f in paths]
 line=f'| {title} | {sum(map(len,data)):,} | {sum(len(gzip.compress(d)) for d in data):,} |'
 lines.append(line)
 if title in ['Initial','Reference build','All runtime files']:print(line)
Path('SIZES.md').write_text('\n'.join(lines)+'\n')
bundle('veloce.zip',web+list(files('README.md','SIZES.md','LICENCES.md')))
bundle('veloce-source.zip',[p for p in files('index.html','assets','js','css','tools','tests','vendor','README.md','LICENCES.md','SIZES.md','ESTIMATE.md') if 'renders' not in p.parts])
bundle('veloce-portfolio.zip',files('portfolio'))
