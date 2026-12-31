#!/usr/bin/env python3
"""Run from any directory; pass your portfolio folder as the first argument."""
import argparse, pathlib, shutil, hashlib, sys, json
p=argparse.ArgumentParser(); p.add_argument('portfolio',nargs='?',default='.'); p.add_argument('--apply',action='store_true'); a=p.parse_args(); root=pathlib.Path(a.portfolio).resolve()
MAPPING = json.loads((root / 'asset-migration.json').read_text(encoding='utf-8'))
if not (root/'assets').is_dir(): sys.exit('Cannot find assets folder in '+str(root))
def digest(p):
 h=hashlib.sha256()
 with p.open('rb') as f:
  for b in iter(lambda:f.read(1024*1024),b''): h.update(b)
 return h.digest()
missing=[]; conflicts=[]; todo=[]
for src,dst in MAPPING.items():
 x,y=root/src,root/dst
 if y.is_file():
  if x.is_file() and digest(x)!=digest(y): conflicts.append(dst)
 elif not x.is_file(): missing.append(src)
 else: todo.append((x,y))
print('Files to copy:',len(todo),'Missing:',len(missing),'Conflicts:',len(conflicts))
for x in missing: print('MISSING:',x)
for x in conflicts: print('CONFLICT:',x)
if missing or conflicts: sys.exit('No changes made. Resolve the above before applying.')
if not a.apply: sys.exit('Dry run only. Add --apply to copy files.')
for x,y in todo:
 y.parent.mkdir(parents=True,exist_ok=True)
 with x.open('rb') as src,y.open('xb') as dst: shutil.copyfileobj(src,dst)
 shutil.copystat(x,y)
print('Complete. Original assets are unchanged. Install the new index.html after checking the copies.')
