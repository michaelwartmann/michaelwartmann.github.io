"""page.html + cloth.js + ../two/people.js -> index.html (site fonts), preview.html (Google fonts, not for the site)"""
import os,re
H=os.path.dirname(os.path.abspath(__file__));j=lambda f:open(H+'/'+f).read().replace('export ','')
F='<style>'+''.join(f'@font-face{{font-family:"{n}";src:url(/fonts/{f}.woff2) format("woff2");font-weight:{w};font-display:swap}}' for n,f,w in(("DM Sans","dm-sans-regular","400 500"),("DM Sans","dm-sans-bold","700"),("Fraunces","fraunces-regular","400 600")))+'</style>'
s=open(H+'/page.html').read().replace('/*CLOTH*/',j('cloth.js')).replace('/*PEOPLE*/',j('../two/people.js'))
open(H+'/preview.html','w').write(s);open(H+'/index.html','w').write(re.sub(r'<!--FONTS-->.*?<!--/FONTS-->',lambda m:F,s))
