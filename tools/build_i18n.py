# Genera ui.js (idioma + modo noche) a partir de tools/strings.json y tools/en.txt.
# Si cambias un texto de la web, actualiza su línea en strings.json / en.txt y ejecuta: python3 tools/build_i18n.py
import json,pathlib,re
root=pathlib.Path(__file__).resolve().parent.parent
S=json.load(open(root/'tools/strings.json'))
D={}
for line in open(root/'tools/en.txt'):
    i,t=line.rstrip('\n').split('|',1); D[S[int(i)]]=t
extra=json.load(open(root/'tools/extra.json'))
D.update(extra['strings'])
src=(root/'tools/ui.src.js').read_text()
(root/'ui.js').write_text(src.replace('__DICT__',json.dumps(D,ensure_ascii=False)).replace('__RULES__',json.dumps(extra['rules'],ensure_ascii=False)))
print(len(D),'textos')
