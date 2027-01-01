# junta src/ em docs/index.html (o site). Rode: python build.py
import os, json, re, urllib.parse
D = os.path.dirname(os.path.abspath(__file__))
src = lambda *p: open(os.path.join(D, 'src', *p), encoding='utf-8').read()
def veste(h):  # visual novo (src/pele.css e src/pele.js) por cima do estilo de base
    cedo = '<script>{const h=document.documentElement;h.classList.add("nova")}</script>'
    h = h.replace('</head>', cedo + '<style id="pele">' + src('pele.css') + '</style></head>', 1)
    i = h.rindex('</body>')
    return h[:i] + '<script>' + src('pele.js') + '</script>' + h[i:]
def svgs(d):
    return {f[:-4]: re.sub(r'>\s+<', '><', src(d, f)).strip() for f in sorted(os.listdir(os.path.join(D, 'src', d))) if f.endswith('.svg')}
uri = lambda s: 'url("data:image/svg+xml,' + urllib.parse.quote(s, safe="=:/ '") + '")'
# reboco do muro e amassado do papel
reboco = uri("<svg xmlns='http://www.w3.org/2000/svg' width='360' height='360'><filter id='a'><feTurbulence type='fractalNoise' baseFrequency='.09 .12' numOctaves='4' seed='4' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .3 0 0 0 0 .26 0 0 0 0 .2 .7 0 0 0 -.3'/></filter><rect width='360' height='360' filter='url(#a)' opacity='.5'/></svg>")
vinco = uri("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='415' preserveAspectRatio='none'><filter id='a' x='0' y='0' width='1' height='1'><feTurbulence type='fractalNoise' baseFrequency='.012 .02' numOctaves='4' seed='9'/><feDiffuseLighting surfaceScale='5' lighting-color='#fff'><feDistantLight azimuth='50' elevation='52'/></feDiffuseLighting></filter><rect width='300' height='415' filter='url(#a)'/></svg>")
css = ':root{--reboco:' + reboco + ';--vinco:' + vinco + '}\n' + src('muro.css') + src('cartazes.css') + src('placar.css')
js = 'const MARCAS = ' + json.dumps(svgs('marcas'), ensure_ascii=False) + ';\nconst ICONES = ' + json.dumps(svgs('icones'), ensure_ascii=False) + ';\n' + src('jogos.js') + src('central.js') + src('placar.js')
h = src('index.html').replace('/*CSS*/', css).replace('/*JS*/', js.replace('</script', '<\\/script'))
os.makedirs(os.path.join(D, 'docs'), exist_ok=True)
open(os.path.join(D, 'docs', 'index.html'), 'w', encoding='utf-8').write(veste(h))
import shutil; shutil.copy(os.path.join(D, 'src', 'icone.svg'), os.path.join(D, 'docs', 'icon.svg'))
print('docs/index.html', len(h.encode()) // 1024, 'KB')
