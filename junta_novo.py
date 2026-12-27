#!/usr/bin/env python3
"""Coloca o novo.js dentro do index.html (no fim do bloco principal do app). Rode depois de mudar o novo.js,
e em seguida o build_csp.py:  python3 junta_novo.py && python3 build_csp.py index.html"""
import re
A,B='/* ==== DESENHO NOVO: gerado de novo.js ==== */','/* ==== FIM DO DESENHO NOVO ==== */'
s=open('index.html',encoding='utf-8').read();n=open('novo.js',encoding='utf-8').read().strip()
assert '</script' not in n
s=s.replace('<script src="novo.js"></script>\n','')
if A in s:
    i=s.index(A);j=s.index(B)+len(B);s=s[:i]+A+'\n'+n+'\n'+B+s[j:]
else:
    # fim do bloco principal: a última "}" sozinha antes do </script> do script principal
    ini=s.index('<script>\n{');fim=s.index('</script>',ini);k=s.rindex('}',ini,fim)
    s=s[:k]+A+'\n'+n+'\n'+B+'\n'+s[k:]
open('index.html','w',encoding='utf-8').write(s);print('novo.js dentro do index.html')
