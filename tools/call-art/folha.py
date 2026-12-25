"""Folha com os seis e todas as peças: python3 folha.py folha.html"""
import sys,importlib
O=dict(clari='Clari',maya='Maya',kai='Kai',zoe='Zoe',finn='Finn',diego='Diego')
from variacoes import versoes
G={n:versoes(n) for n in O}
# nome, olhos, sobrancelhas, boca
CENAS=[('Sorrindo','abertos','normal','sorri'),('Ouvindo','abertos','atenta','ouve'),('Pensando','dir','pensando','ouve'),('Falando','abertos','normal','fala'),('Rindo','sorrindo','normal','riso'),('Surpresa','surpresos','surpresa','o'),('Preocupação','abertos','preocupada','mbp')]
cont=0
def rosto(n,o='abertos',s='normal',b='sorri',vb='0 0 400 480',w=180,h=216,v=0):
    global cont; import re; cont+=1; p=G[n][v]
    x=''.join(q if isinstance(q,str) else q[dict(olhos=o,sobrancelhas=s,boca=b)[k]] for k,q in p.items())
    x=re.sub(r'id="([^"]+)"',lambda m:f'id="{m[1]}-{cont}"',x); x=re.sub(r'url\(#([^)]+)\)',lambda m:f'url(#{m[1]}-{cont})',x)
    return f'<svg viewBox="{vb}" width="{w}" height="{h}">{x}</svg>'
