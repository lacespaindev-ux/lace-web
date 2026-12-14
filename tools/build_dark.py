# Genera dark.css (modo noche) invirtiendo los grises de style.css. Ejecutar tras cambiar style.css.
import re,pathlib,tinycss2
root=pathlib.Path(__file__).resolve().parent.parent
PROP=re.compile(r'^(color|background(-color|-image)?|border(-(top|right|bottom|left|block|inline))?(-color)?|fill|stroke|outline(-color)?|--.+)$')
SKIP=('.intro','.orb-art','.oi','.i-','.wk-dom','.phone','.ui-')
def inv(v): return max(13,255-v)
def hx(m):
    h=m.group(1)
    if len(h) in (3,4): h=''.join(c*2 for c in h)
    return '#'+''.join('%02x'%inv(int(h[i:i+2],16)) for i in (0,2,4))+h[6:]
def conv(v):
    v=re.sub(r'#([0-9a-fA-F]{3,8})\b',hx,v)
    v=re.sub(r'(rgba?\()\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)',lambda m:m[1]+','.join(str(inv(int(x))) for x in m.groups()[1:]),v)
    v=re.sub(r'(?<![-\w])white(?![-\w])','#0d0d0d',v); return re.sub(r'(?<![-\w])black(?![-\w])','#f2f2f2',v)
def rules(nodes):
    out=[]
    for r in nodes:
        if r.type=='at-rule' and r.lower_at_keyword=='media':
            inner=rules(tinycss2.parse_rule_list(r.content,skip_comments=True,skip_whitespace=True))
            if inner: out.append('@media '+tinycss2.serialize(r.prelude).strip()+'{\n'+'\n'.join(inner)+'\n}')
        elif r.type=='qualified-rule':
            sels=[s.strip() for s in re.split(r',(?![^()]*\))',tinycss2.serialize(r.prelude)) if s.strip()]
            sels=[s for s in sels if not any(k in s for k in SKIP)]
            decl=[d for d in tinycss2.parse_declaration_list(r.content,skip_comments=True,skip_whitespace=True) if d.type=='declaration' and PROP.match(d.name)]
            if not sels or not decl: continue
            p='html[data-theme=dark]'
            full=[p if s in (':root','html') else (p+s[4:] if s.startswith('html') else p+' '+s) for s in sels]
            out.append(','.join(full)+'{'+';'.join(d.name+':'+conv(tinycss2.serialize(d.value).strip())+(' !important' if d.important else '') for d in decl)+'}')
    return out
css=(root/'style.css').read_text()
body=rules(tinycss2.parse_stylesheet(css,skip_comments=True,skip_whitespace=True))
extra='''
html[data-theme=dark]{color-scheme:dark}
html[data-theme=dark] body{background:#0d0d0d;color:#f2f2f2}
html[data-theme=dark] .final-cta,html[data-theme=dark] .cta-band{--forest:#1a1a1a;--ink:#f2f2f2;--on-forest:#f2f2f2;background:#171717;color:#f2f2f2;border-block:1px solid #2a2a2a}
html[data-theme=dark] .final-cta h2,html[data-theme=dark] .cta-band h2,html[data-theme=dark] .cta-band p,html[data-theme=dark] .final-cta p{color:#f2f2f2}
html[data-theme=dark] .final-cta .button.light,html[data-theme=dark] .cta-band .button.light{background:#f2f2f2;color:#0d0d0d;border-color:#f2f2f2}
html[data-theme=dark] .final-cta .button.ghost,html[data-theme=dark] .cta-band .button.ghost{background:transparent;color:#f2f2f2;border-color:#555}
'''
(root/'dark.css').write_text('/* Generado por tools/build_dark.py: no editar a mano */\n'+'\n'.join(body)+extra)
