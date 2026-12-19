"""Generate private Vercel data module from a locally supplied manual PDF."""
import base64, gzip, json, re, subprocess, sys
from pathlib import Path
src = subprocess.check_output(['pdftotext','-raw',sys.argv[1],'-']).decode()
pages = src.split('\f')
if not pages[-1].strip(): pages.pop()
clean = []
for p in pages:
    p = re.sub(r'^\s*\[Model: ZE2\]\s*$', '', p, flags=re.M)
    p = re.sub(r'(?<=\w)-\n(?=[a-zäöüß])','',p)
    clean.append(re.sub(r'\s+',' ',p).strip())
data = gzip.compress(json.dumps(clean,ensure_ascii=False,separators=(',',':')).encode(),mtime=0)
dest = Path(__file__).parent / 'lib' / 'data.cjs'
dest.parent.mkdir(exist_ok=True)
dest.write_text('module.exports = "'+base64.b64encode(data).decode()+'";')
print(f'{len(clean)} pages indexed. Do not commit generated data.')
