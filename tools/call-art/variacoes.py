"""Três versões de cada pessoa: a de sempre e mais duas. Muda a cor de uma roupa, um acessório ou a hora do dia no fundo.
Rosto, cabelo e contorno da roupa são os mesmos, então todas as expressões servem em todas as versões."""
import re,importlib
import traco as T
from base import *
import roupa as R
def troca(s,m): return re.sub(r'#[0-9a-fA-F]{6}\b',lambda x:m.get(x[0].lower(),x[0]),s)
def estrela(x,y,r,cor): return f'<path fill="{cor}" d="M{x} {y-r}Q{x+r*.16:.1f} {y-r*.16:.1f} {x+r} {y}Q{x+r*.16:.1f} {y+r*.16:.1f} {x} {y+r}Q{x-r*.16:.1f} {y+r*.16:.1f} {x-r} {y}Q{x-r*.16:.1f} {y-r*.16:.1f} {x} {y-r}Z"/>'
# cada versão: cores da roupa, cores do fundo, enfeite na roupa (corpo), enfeite no cabelo (frente), enfeite no fundo
def broche(x,y,cor,claro): return f'<circle cx="{x}" cy="{y+1.2}" r="9" fill="#000" opacity=".16"/><circle cx="{x}" cy="{y}" r="9" fill="{claro}"/><circle cx="{x}" cy="{y}" r="7" fill="{cor}"/>'
def lenco(cor,esc,claro):
    return F(esc,'500,800! 548,858 627,884 706,858 754,800! 748,836! 700,890 627,914 554,890 506,836!')+F(cor,'498,790! 550,846 627,870 704,846 756,790! 760,822! 706,876 627,900 548,876 494,822!')+F(cor,'604,880! 650,880! 700,968! 640,946! 610,984! 580,940!')+mecha(esc,'627,892 634,920 642,944',7)+F(claro,'600,868! 654,868! 648,908! 606,908!')
V={
'maya':[{},
 dict(roupa=dict(top='#8f3f62',ts='#702c4b',td='#5a2039',tl='#b0607f'),fundo={'#a9dccb':'#f3cfa0','#7fc3b0':'#e3ab6e','#86c8b6':'#e5b27a','#93d0be':'#edbf8b','#6fb5a2':'#cf9459','#a3dac9':'#f3cd9c','#5fa592':'#b97f49','#4f9582':'#9c6636','#f3e3bd':'#fff0cd','#d98d5f':'#b0584a'}),
 dict(roupa=dict(top='#4f8a72',ts='#3a6f5a',td='#2c5746',tl='#7bb097'),fundo={'#a9dccb':'#bcd3ee','#7fc3b0':'#92b2da','#86c8b6':'#9dbbe0','#93d0be':'#aac6e8','#6fb5a2':'#7c9fcc','#a3dac9':'#bdd4ef','#5fa592':'#6a8dbd','#4f9582':'#557aac'},frente=lambda:'<g transform="translate(263 118) rotate(38)"><rect x="-15" y="-4" width="30" height="8" rx="4" fill="#c98f22"/><rect x="-15" y="-5" width="30" height="8" rx="4" fill="#f2c14e"/></g>')],
'kai':[{},
 dict(roupa=dict(top='#4a5a78',ts='#36445f',tdk='#28344b',tli='#6b7d9e'),fundo={'#fbdc86':'#5b5a8c','#f3c353':'#45447a','#eab548':'#504f86','#e9b244':'#38376a','#d99b30':'#2c2b58','#c98527':'#2c2b58','#e8704f':'#ffb14d','#f28c6a':'#ffd27a','#c9563a':'#e88a35','#a4482f':'#a8452f'}),
 dict(roupa=dict(top='#7a9a4c',ts='#5f7d38',tdk='#4a642a',tli='#9cb96f'),corpo=lambda:broche(118,388,'#2cb5a5','#fff6e4')+'<path d="M114.500 388.500l2.600 2.800 5-6" fill="none" stroke="#fff6e4" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/>')],
'zoe':[{},
 dict(roupa=dict(top='#7c57a8',ts='#604088',td='#4a2f6c',tl='#a585cc'),fundo={'#ffbda3':'#f9c6d8','#f6977a':'#e58fb0','#ef8a6c':'#df87aa','#f6a083':'#ea9fbc','#fbb79c':'#f4bdd1','#ffd0bb':'#fbd5e2'}),
 dict(roupa=dict(top='#e0983a',ts='#bd7a24',td='#955d17',tl='#f3bd6c',cr='#2f3a4f',crs='#222b3d'),fundo={'#ffbda3':'#a8d8dc','#f6977a':'#6db7be','#ef8a6c':'#66b2ba','#f6a083':'#80c2c9','#fbb79c':'#a3d6db','#ffd0bb':'#c0e6e8'})],
'finn':[{},
 dict(roupa=dict(li='#b5493f'),fundo={'#b4def5':'#ffd3a8','#86c3e8':'#f8a77c','#8fcbec':'#f9b083','#d3e8dc':'#ffcf8f','#ffe08c':'#fff0b8','#e4f4fc':'#ffe3cc','#62add6':'#b9718c','#4d9bc9':'#a45f80','#3f8dbc':'#8d4f74','#347fae':'#773f66','#d9f0fb':'#ffd9c4','#ffe9a8':'#ffe9b8'}),
 dict(roupa=dict(top='#d9b06a',ts='#b98d48',td='#94702f',tl='#efd09a',li='#2f7d6b'))],
'diego':[{},
 dict(roupa=dict(top='#7a5a3a',ts='#5c4128',td='#46301c',tl='#a5835c'),corpo=lambda:lenco('#cf4a3c','#a5352b','#e4705f'),fundo={'#d9eab0':'#c3e2f2','#b3d17c':'#93c5e2','#c3da94':'#a6d0e8','#9fbd72':'#7fb0cf','#6d8b4d':'#47708d','#587440':'#355b77','#f3f7e6':'#f2f9fd','#a9c27f':'#86b5d2'}),
 dict(roupa=dict(cr='#e2a33c',crs='#c58527',crd='#a26a19'),fundo={'#d9eab0':'#f6d9b8','#b3d17c':'#e8b888','#c3da94':'#edc79d','#9fbd72':'#d2a071','#6d8b4d':'#8a5c3b','#587440':'#6f4629','#f3f7e6':'#fff6ea','#a9c27f':'#d9ab80'})],
# a Clari muda pouco: outra hora da noite, outro casaco. O desenho é o do Caio, só as cores trocam
'clari':[{},
 dict(corpo_cor={'#f6efef':'#4a4666','#efecef':'#413d5b','#dcd8dd':'#37344f','#cfc6cb':'#37344f','#cbc6cd':'#d8d5e2','#bab2ba':'#2d2a43','#2f2b32':'#e9e4ec','#222025':'#cfc8d6'},fundo={'#6d6f8f':'#3f4a78','#9191b1':'#6574a6'}),
 dict(fundo={'#6d6f8f':'#c98fa6','#9191b1':'#efc3c0','#f7efeb':'#fff7ec'},corpo_cor={'#f6efef':'#c9d3e4','#efecef':'#bcc8dc','#dcd8dd':'#a9b6cd','#cfc6cb':'#a3b0c8','#bab2ba':'#8f9db8'})]}
def versoes(n):
    m=importlib.import_module(n); r=[]
    for v in V[n]:
        p=dict(m.partes); c=dict(m.c,**v.get('roupa',{}))
        if n!='clari': p['corpo']=getattr(R,n+'_corpo')(c)
        p['corpo']=troca(p['corpo'],v.get('corpo_cor',{}))+(v['corpo']() if 'corpo' in v else '')
        p['fundo']=troca(p['fundo'],v.get('fundo',{}))
        if 'frente' in v: p['cabelo-frente']+=v['frente']()
        r.append(p)
    return r
