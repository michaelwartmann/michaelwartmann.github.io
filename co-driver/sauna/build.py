"""page.html holds both languages as {{english||deutsch}}. Writes index.html and de/index.html."""
import re,os
H=os.path.dirname(os.path.abspath(__file__));s=open(H+'/page.html').read()
for k,f in((1,'index.html'),(2,'de/index.html')):
    o=re.sub(r'\{\{(.*?)\|\|(.*?)\}\}',lambda m:m.group(k),s,flags=re.S);assert '{{' not in o;open(H+'/'+f,'w').write(o)
print('ok')
