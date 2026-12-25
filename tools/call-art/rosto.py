"""Peças que trocam no rosto: olhos, sobrancelhas e bocas dos seis. Todas nas mesmas coordenadas, então trocar uma não mexe o resto.
As da Clari que o Caio desenhou ficam em clari/ e não passam por aqui; aqui saem só as que faltavam, com as cores e o traço dela."""
import re,colorsys
import traco as T
from base import *
OLHOS=('abertos','meio','fechados','sorrindo','esq','dir','surpresos')
SOBR=('normal','atenta','pensando','surpresa','preocupada')
BOCAS=('ouve','sorri','meia','fala','bem','o','mbp','riso')
MIR=1250   # o eixo que os olhos e as sobrancelhas das bases já usam
def esp(s): # espelha mantendo quinas
    return ' '.join((lambda a:f'{MIR-float(a[0]):g},{a[1]}')(t.rstrip('!').split(','))+('!' if t.endswith('!') else '') for t in s.split())
def escuro(h,k=.72): return '#'+''.join(f'{int(int(h[i:i+2],16)*k):02x}' for i in(1,3,5))

# ---------------------------------------------------------------- olhos
MEIO='479,466! 500,456 526,453 552,457 573,468! 565,490 543,503 520,501 498,487'
CIL={ # pálpebra de cima: f = com cílio no canto, m = sem
 'abertos':{'f':T.LASH,'m':LASHM},
 'meio':{'f':'458,447! 468,450 478,448! 498,440 524,437 549,441 566,452 575,465! 574,471 571,470! 554,460 526,456 502,458 487,465 480,475! 474,470 472,463! 463,458','m':'468,468! 478,456 502,446 526,443 554,448 575,460! 583,472! 577,476 571,470! 552,460 526,456 502,458 486,466 478,476!'},
 'fechados':{'f':'459,468! 468,472 479,471! 496,483 524,489 551,484 569,471! 573,470 575,474! 562,491 545,500 524,503 498,498 480,486! 466,481','m':'468,472! 475,470 480,473! 498,485 524,490 552,484 571,470! 577,468 580,475! 564,493 546,502 524,505 500,501 480,489!'},
 'sorrindo':{'f':'455,471! 465,474 474,470! 490,452 508,443 527,441 547,445 565,458 577,480! 576,486 571,484! 558,467 544,458 526,455 507,459 490,470 479,488! 472,488 469,482! 460,480','m':'469,484! 484,460 504,446 526,443 549,447 567,461 580,482! 578,489 571,487! 558,469 544,460 526,457 507,461 492,470 480,488! 473,491'}}
def olho_aberto(c,n,tipo,ey=1,dx=0,abre=1,iris=1,meio=False,prega=True):
    o='';e=ey*abre; mv=lambda y:464+(y-464)*e
    g=lambda s:' '.join((lambda a,q:f'{a[0]},{mv(float(a[1])):.1f}{q}')(t.rstrip('!').split(','),'!' if t.endswith('!') else '') for t in s.split())
    if meio: g=lambda s:s
    forma=g(MEIO if meio else EYE); q=iris
    for lado,m,cx in(('e',None,c.get('cx',536)),('d',MIR,1254-c.get('cx',536))):
        k=dict(mir=m); cid=f'{n}-{lado}'; y=464; x=cx+dx
        o+=f'<clipPath id="clip-{cid}"><path d="{path(forma,**k)}"/></clipPath>'+F(c.get('br','#fffdfb'),forma,**k)+f'<g clip-path="url(#clip-{cid})">'
        o+=E(c['ir'][0],x,y,34*q,39*q)+E(c['ir'][1],x,y-3,32*q,35*q)+F(c['ir'][2],f'{x-31*q},{y+10*q}! {x-16*q},{y+1} {x},{y-2} {x+16*q},{y+1} {x+31*q},{y+10*q}! {x+22*q},{y+29*q} {x},{y+37*q} {x-22*q},{y+29*q}')+E(c['ir'][3],x,y+24*q,16*q,11*q)+E(c['ir'][4],x,y,12.5*q,14.5*q)
        o+=(E('#fff',x+6,y+2,7) if meio else E('#fff',x+(2 if c.get('umbrilho') else 4),y-15*q,(8.6 if c.get('umbrilho') else 9)*q))+('' if c.get('umbrilho') or meio else E('#fff',x-13*q,y+13*q,4))
        if not meio: o+=op(F(c.get('pal','#cdbfc6'),g('470,470! 484,448 505,435 526,430 552,436 580,460! 570,410! 470,410!'),**k),.5)
        o+='</g>'+F(c['ink'],g(CIL['meio' if meio else 'abertos'][tipo]),**k)
        if prega or meio:
            d=-6 if abre>1 else 0; s=f'482,{420+d} 524,{398+d} 566,{416+d}' if not meio else '488,428 524,416 562,430'
            o+=op(mecha(c['sk3'] if prega else c['sk2'],mir(s,MIR) if m else s,6),.75)
    return o
def olho_fechado(c,tipo,qual): return F(c['ink'],CIL[qual][tipo])+F(c['ink'],CIL[qual][tipo],mir=MIR)
def olhos_de(c,n,tipo,ey=1,prega=True,so=OLHOS):
    f={'abertos':lambda:olho_aberto(c,n+'-ab',tipo,ey,prega=prega),'meio':lambda:olho_aberto(c,n+'-me',tipo,ey,meio=True,prega=prega),
       'fechados':lambda:olho_fechado(c,tipo,'fechados'),'sorrindo':lambda:olho_fechado(c,tipo,'sorrindo'),
       'esq':lambda:olho_aberto(c,n+'-es',tipo,ey,dx=-13,prega=prega),'dir':lambda:olho_aberto(c,n+'-di',tipo,ey,dx=13,prega=prega),
       'surpresos':lambda:olho_aberto(c,n+'-su',tipo,ey,abre=1.14,iris=.84,prega=prega)}
    return {k:f[k]() for k in so}

# ---------------------------------------------------------------- sobrancelhas: (altura, giro) da esquerda e da direita
GIRO={'normal':(0,0,0,0),'atenta':(-13,3,-13,3),'pensando':(7,7,-22,4),'surpresa':(-27,0,-27,0),'preocupada':(-7,-19,-7,-19)}
def sobr_de(c,s,dy=0,dir_=0,eixo=(521,370),k=1,so=SOBR):
    """dy e dir_ = o jeito de cada um em descanso; k = quanto a sobrancelha se move"""
    r={}
    for nome in so:
        a,ga,b,gb=GIRO[nome]; o=''
        for lado,y,gi in((0,dy+a*k,ga*k),(1,dy+dir_*(nome=='normal')+b*k,-gb*k)):
            x=eixo[0] if not lado else MIR-eixo[0]
            d=F(c['brow'],esp(s) if lado else s)
            t='' if not(y or gi) else f'translate(0 {f(y*T.S)})'+(f' rotate({f(gi)} {f(x*T.S+T.TX)} {f(eixo[1]*T.S+T.TY)})' if gi else '')
            o+=d if not t else d.replace('<path ',f'<path transform="{t}" ',1)
        r[nome]=o
    return r

# ---------------------------------------------------------------- bocas
FORMA={ # canto esquerdo, cinco pontos em cima, canto direito, cinco embaixo: a mesma conta em todas, para uma virar a outra
 'meia':'587,581! 607,576 627,578 647,576 667,581! 664,597 648,607 627,609 606,607 590,597',
 'fala':'579,566! 603,561 627,564 651,561 675,566! 673,596 653,615 627,620 601,615 581,596',
 'bem':'578,571! 602,565 627,568 652,565 676,571! 680,608 657,637 627,643 597,637 574,608',
 'o':'602,592 607,573 627,564 647,573 652,592 649,608 641,619 627,623 613,619 605,608',
 'riso':'560,556! 592,562 627,564 662,562 694,556! 693,588 667,615 627,623 587,615 561,588'}
def boca_aberta(c,n,k,dy=0,lw=3.2,gir=0,alt=1):
    d=path(FORMA[k],dy=dy); cid=f'clip-{n}-{k}'
    base={'meia':608,'fala':619,'bem':643,'o':622,'riso':622}[k]
    o=f'<clipPath id="{cid}"><path d="{d}"/></clipPath><path fill="{c["dentro"]}" d="{d}"/><g clip-path="url(#{cid})">'
    if k!='meia': 
        h={'fala':27,'bem':31,'o':15,'riso':30}[k]; w={'fala':37,'bem':38,'o':20,'riso':53}[k]
        o+=F(c['ling'],f'{627-w},{base+12}! {627-w*.75:.0f},{base-h*.62:.0f} 627,{base-h} {627+w*.75:.0f},{base-h*.62:.0f} {627+w},{base+12}!',dy=dy)
    if k!='o':
        t={'meia':(572,590),'fala':(553,581),'bem':(557,587),'riso':(546,585)}[k]
        o+=F('#fffdfb',f'550,{t[0]}! 704,{t[0]}! 696,{t[1]-6}! 662,{t[1]} 627,{t[1]+2} 592,{t[1]} 558,{t[1]-6}!',dy=dy)
    o+=f'</g><path fill="none" stroke="{c["lip"]}" stroke-width="{lw+(1 if k=="o" else 0):g}" stroke-linejoin="round" d="{d}"/>'
    return gira(o,gir,dy)
def gira(o,g,dy=0): return o if not g else f'<g transform="rotate({g} 200 {f((590+dy)*T.S+T.TY)})">{o}</g>'
def covinha(c,dy=0): return op(mecha(c['sk3'],f'604,{622+dy} 627,{627+dy} 650,{622+dy}',7),.8)
def boca_ouve(c,dy=0,gir=0): return gira(F(c['lip'],'584,585! 584,579 591,580! 606,586 627,587 648,586 663,580! 670,579 670,585! 652,597 627,601 602,597',dy=dy),gir,dy)+(covinha(c,dy) if c.get('cov',1) else '')
def boca_mbp(c,dy=0,gir=0):
    return gira(F(c['lip'],'586,587! 602,579 616,576 627,579 638,576 652,579 668,587! 652,598 627,603 602,598',dy=dy)+mecha(c['lipd'],f'588,{587+dy} 627,{590+dy} 666,{587+dy}',6,ini=.3,fim=.3),gir,dy)
def bocas_de(c,n,sorri=None,riso=None,dy=0,desce=None,lw=3.2,gir=0,vinco=False,bigode=None,so=BOCAS):
    """dy = altura da boca de cada um; desce = ajuste de uma boca só (a bem aberta não pode encostar no queixo)"""
    c.setdefault('dentro','#6d2a35');c.setdefault('ling','#e5786f');c.setdefault('lipd',escuro(c['lip']))
    r={}
    for k in so:
        y=dy+(desce or {}).get(k,0)
        if k=='sorri': b=sorri or sorriso(c,y)
        elif k=='riso' and riso: b=riso
        elif k=='ouve': b=boca_ouve(c,y,gir)
        elif k=='mbp': b=boca_mbp(c,y,gir)
        else: b=boca_aberta(c,n,k,y,lw,gir if k!='o' else 0)
        if k=='riso' and vinco: b+=mecha(c['sk3'],f'546,{548+y} 538,{560+y} 542,{574+y}',6)+mecha(c['sk3'],f'708,{548+y} 716,{560+y} 712,{574+y}',6)
        r[k]=b+(bigode(k) if bigode else '')
    return r
