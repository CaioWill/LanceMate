"""Grava cada peça dos seis em PASTA/<nome>/: fundo, cabelo-tras, corpo, cabeca, olhos-*, sobrancelhas-*, boca-*, cabelo-frente, e fundo-2, corpo-2... das outras versões.
Uso: python3 gera.py PASTA   (precisa de numpy)"""
import sys,os
from base import svg
from folha import G
out=sys.argv[1]
for n,vs in G.items():
    os.makedirs(os.path.join(out,n),exist_ok=True); t=0
    for i,p in enumerate(vs):
        for k,v in p.items():
            if i and v==vs[0][k]: continue
            for nome,s in ([(k,v)] if isinstance(v,str) else [(f'{k}-{q}',s) for q,s in v.items()]):
                s=svg(s); t+=len(s); open(os.path.join(out,n,nome+(f'-{i+1}' if i else '')+'.svg'),'w').write(s)
    print(n,t,'bytes')
