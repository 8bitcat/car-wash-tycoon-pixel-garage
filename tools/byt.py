# Byter ut hela funktioner i en js-fil mot de med samma namn i en annan: python tools/byt.py js/karta.js ny.js
import re, sys
mal, ny = sys.argv[1], sys.argv[2]
def slut(s, i):
    n = s.index('\n', i); rad = s[i:n]
    return n + 1 if rad.rstrip().endswith('}') and rad.count('{') == rad.count('}') else s.index('\n}\n', i) + 3
s = open(mal, encoding='utf8', newline='').read().replace('\r\n', '\n')
n = open(ny, encoding='utf8').read().replace('\r\n', '\n')
for m in re.finditer(r'(?m)^(?:export )?function (\w+)\(', n):
    g = re.search(r'(?m)^(?:export )?function ' + m[1] + r'\(', s)
    assert g, m[1]
    s = s[:g.start()] + n[m.start():slut(n, m.start())] + s[slut(s, g.start()):]
open(mal, 'w', encoding='utf8', newline='\n').write(s)
