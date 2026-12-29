"""column/page.html, gtl/page.html and climate/page.html hold both languages as {{english||deutsch}}; frame.html is what they share.
Writes index.html and de/index.html. With a folder as argument: a preview there, English, with relative paths."""
import re,os,sys,shutil
H=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));F=open(H+'/plant/frame.html').read();PRE=sys.argv[1] if len(sys.argv)>1 else None
for d in('column','gtl','climate'):
    part=dict(re.findall(r'<!--(\w+)-->\n(.*?)(?=\n<!--\w+-->|\Z)',open(f'{H}/{d}/page.html').read(),flags=re.S))
    s=re.sub(r'<!--(\w+)-->',lambda m:part.get(m.group(1),'').strip(),F).replace('DIR',d)
    if 'philia:{' in part['script']:
        for a,b in((' and nothing is sent. The plant','. What you write to Philia is sent, with a note about what you see. The plant'),(', nichts wird verschickt. Die Anlage','. Was du Philia schreibst, wird mit einer Notiz über das, was du siehst, verschickt. Die Anlage')):assert a in s;s=s.replace(a,b)
    for k,f in((1,'index.html'),(2,'de/index.html')):
        o=re.sub(r'\{\{(.*?)\|\|(.*?)\}\}',lambda m:m.group(k),s,flags=re.S);assert '{{' not in o and '<!--' not in o,d;os.makedirs(f'{H}/{d}/de',exist_ok=True)
        if not PRE:open(f'{H}/{d}/{f}','w').write(o)
        elif k==1:
            P=f'{PRE}/{d}';shutil.rmtree(P,ignore_errors=True)
            for x in('plant','fonts',d):os.makedirs(f'{P}/{x}')
            t=o.replace('/co-driver/plant/','plant/').replace(f'/co-driver/{d}/',f'{d}/')
            t=re.sub(r'<div class="nav">.*?</div>','',t,flags=re.S);t=re.sub(r'<link rel="(icon|alternate)".*?>','',t);t=re.sub(r"from'(plant|column|gtl|climate)/",r"from'./\1/",t)
            t=re.sub(r'<a href="/[^"]*">(.*?)</a>',r'\1',t)
            t=t.replace('</title>','</title>\n<meta name="claude:search" content="'+part['search'].strip()+'">',1)
            open(P+'/index.html','w').write(t)
            for x in('plant.js','worker.js'):shutil.copy(f'{H}/plant/{x}',f'{P}/plant/{x}')
            open(P+'/plant/plant.css','w').write(open(H+'/plant/plant.css').read().replace('/fonts/','../fonts/'))
            for x in(d+'.js','person.js','goals.js'):shutil.copy(f'{H}/{d}/{x}',f'{P}/{d}/{x}')
            [shutil.copy(f'{H}/{x}',f'{P}/{x}') for x in('controller.js','why.js','philia.js')]
            for x in('dm-sans-regular','dm-sans-bold','fraunces-regular'):shutil.copy(f'{H}/../fonts/{x}.woff2',f'{P}/fonts/')
print('ok')
