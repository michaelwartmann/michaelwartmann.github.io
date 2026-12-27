"""page.html holds both languages as {{english||deutsch}}; exam.html is put in at <!--EXAM-->. Writes index.html and de/index.html."""
import re,os
H=os.path.dirname(os.path.abspath(__file__));s=open(H+'/page.html').read();x=H+'/exam.html'
s=s.replace('<!--EXAM-->',open(x).read() if os.path.exists(x) else '')
for k,f in((1,'index.html'),(2,'de/index.html')):
    o=re.sub(r'\{\{(.*?)\|\|(.*?)\}\}',lambda m:m.group(k),s,flags=re.S);assert '||' not in re.sub(r'<script>.*?</script>','',o,flags=re.S);open(H+'/'+f,'w').write(o)
print('ok')
