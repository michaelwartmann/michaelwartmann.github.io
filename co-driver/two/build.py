"""app.html + two.js + cast.js -> index.html for the site (own fonts), preview.html (Google fonts); lab/page.html + two.js -> lab/index.html"""
import os,re
H=os.path.dirname(os.path.abspath(__file__));r=lambda f:open(H+'/'+f).read();j=lambda f:r(f).replace('export ','')
F='<style>'+''.join(f'@font-face{{font-family:"{n}";src:url(/fonts/{f}.woff2) format("woff2");font-weight:{w};font-display:swap}}' for n,f,w in(("DM Sans","dm-sans-regular","400 500"),("DM Sans","dm-sans-bold","700"),("Fraunces","fraunces-regular","400 600")))+'</style>'
def out(src,dst,own):
    s=r(src).replace('/*TWO*/',j('two.js')).replace('/*CAST*/',j('cast.js')).replace('/*PEOPLE*/',j('people.js'))
    if own:s=re.sub(r'(<!--FONTS-->)?<link rel="stylesheet" href="https://fonts.googleapis[^>]*>(<!--/FONTS-->)?',lambda m:F,s)
    open(H+'/'+dst,'w').write(s)
out('app.html','index.html',1);out('app.html','preview.html',0);out('lab/page.html','lab/index.html',1)
