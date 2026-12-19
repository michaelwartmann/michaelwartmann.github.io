"""Private build step. No manuscript data is written to the public repository."""
import fitz, json, base64, re, sys, pathlib
root=pathlib.Path(__file__).parent
doc=fitz.open(sys.argv[1])
toc=doc.get_toc()
assert len(toc)==84
chapters=[]
def page_content(page,first):
    rows=[]
    for b in page.get_text('dict',flags=fitz.TEXTFLAGS_TEXT)['blocks']:
        if b['type']!=0: continue
        for line in b['lines']:
            spans=line['spans']; t=''.join(s['text'] for s in spans).strip()
            x,y,x1,y1=line['bbox']
            if not t or y<47 or y>550: continue
            if first and max(s['size'] for s in spans)>16: continue
            # Retain small superscript characters from source, when recognisable.
            t=''.join(s['text'].translate(str.maketrans('0123456789','⁰¹²³⁴⁵⁶⁷⁸⁹')) if s['size']<8.5 and s['text'].isdigit() and len(spans)>1 else s['text'] for s in spans).strip()
            rows.append((x,y,x1,y1,t))
    if not rows:return []
    baseline=min(r[0] for r in rows); paras=[]; buf=''; last=None
    for x,y,x1,y1,t in rows:
        new=bool(buf and last and (x-baseline>10 or y-last[1]>21 or (last[2]<baseline+195 and not buf.endswith('-'))))
        if new: paras.append(buf);buf=''
        if buf.endswith('-') and t[:1].islower():
            buf=buf[:-1]+t
        elif buf:buf+=' '+t
        else:buf=t
        last=(x,y,x1,y1,t)
    if buf:paras.append(buf)
    return paras
for j,(_,title,start) in enumerate(toc):
    end=toc[j+1][2]-1 if j+1<len(toc) else len(doc)
    number=j-2 if 3<=j<=82 else None
    ident=('opening' if j==2 else 'ending' if j==83 else 'chapter-'+str(number) if number else 'front-'+str(j))
    if j==2:title='Anfang (= Ende)'
    if j==83:title='Ende (= Anfang)'
    c={'id':ident,'title':title,'number':number,'start':start,'end':end,'pages':[],'images':[]}
    seen=set()
    for n in range(start,end+1):
        p=doc[n-1]; paras=page_content(p,n==start)
        if paras:c['pages'].append({'page':n,'paragraphs':paras})
        for img in p.get_images():
            xref=img[0]
            if xref in seen:continue
            seen.add(xref); raw=doc.extract_image(xref)
            typ={'jpg':'jpeg'}.get(raw['ext'],raw['ext'])
            c['images'].append({'page':n,'src':f'data:image/{typ};base64,'+base64.b64encode(raw['image']).decode()})
    chapters.append(c)
book={'version':1,'title':'Aletheia','author':'Michael Wartmann','chapters':chapters}
data=json.dumps(book,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
(root/'aletheia-book.json').write_text(data,encoding='utf-8')
shell=(root/'index.html').read_text(encoding='utf-8')
out=shell.replace('<script id="bookdata" type="application/json">null</script>','<script id="bookdata" type="application/json">'+data+'</script>')
(root/'Aletheia-Living-Book-preview.html').write_text(out,encoding='utf-8')
print('Entries:',len(chapters),'chapters:',sum(bool(c['number']) for c in chapters),'images:',sum(len(c['images']) for c in chapters),'text pages:',sum(len(c['pages']) for c in chapters),'words:',sum(len(p.split()) for c in chapters for page in c['pages'] for p in page['paragraphs']))
print('Opening:',chapters[2]['pages'][0]['paragraphs'][0][:200])
print('Last:',chapters[-1]['pages'][-1]['paragraphs'][-1][-200:])
