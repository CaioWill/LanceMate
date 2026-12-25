"""Ferramentas do traço: as do traco.py, mais mechas afinadas, cachos e peças do rosto. Coordenadas do desenho: centro x=627."""
import math, traco as T
from traco import F,ST,E,path,hobby,f
CX=627
def amostra(pts,n=40):
    h=hobby(pts) if len(pts)>2 else None
    if h is None:
        a,b=pts[0],pts[-1]; return [(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n) for i in range(n+1)]
    out=[pts[0]]; k=max(4,n//len(h)); p=pts[0]
    for c1,c2,q in h:
        for i in range(1,k+1):
            t=i/k;u=1-t
            out.append(tuple(u**3*p[j]+3*u*u*t*c1[j]+3*u*t*t*c2[j]+t**3*q[j] for j in(0,1)))
        p=q
    return out
def P(s): return [tuple(map(float,t.split(','))) for t in s.split()]
def mir(s,m=2*CX): return ' '.join((lambda a:f'{m-float(a[0]):g},{a[1]}')(t.split(',')) for t in s.split())
def mecha(col,s,w,pico=.45,fim=0,ini=0,n=5,m=False,op=None):
    """fita que afina nas pontas: s = linha do meio; w = largura; pico = onde é mais larga; ini/fim = largura nas pontas (0 a 1)"""
    if m: s=mir(s)
    q=amostra(P(s)); N=len(q)-1; L=[];R=[]
    for i in range(1,n+1):
        t=i/(n+1); j=round(t*N); a,b=q[max(0,j-1)],q[min(N,j+1)]; dx,dy=b[0]-a[0],b[1]-a[1]; d=math.hypot(dx,dy) or 1
        x=t/pico if t<pico else (1-t)/(1-pico); base=ini if t<pico else fim
        g=w/2*(base+(1-base)*math.sin(x*math.pi/2)**.9); L.append((q[j][0]-dy/d*g,q[j][1]+dx/d*g)); R.append((q[j][0]+dy/d*g,q[j][1]-dx/d*g))
    c=lambda p:f'{p[0]:.1f},{p[1]:.1f}'
    o=F(col,c(q[0])+'! '+' '.join(map(c,L))+' '+c(q[-1])+'! '+' '.join(map(c,R[::-1])))
    return o if op is None else o.replace('<path ',f'<path opacity="{op}" ',1)
def linhas(col,w,*ss,**k): return ''.join(mecha(col,s,w,**k) for s in ss)
def ondas(col,s,b=.2,fecha=True):
    """contorno de cabelo cacheado: cada trecho vira um gomo para fora"""
    p=P(s)+([P(s)[0]] if fecha else []); o='M'+T.P(p[0])
    for a,c in zip(p,p[1:]):
        dx,dy=c[0]-a[0],c[1]-a[1]; nx,ny=dy*b*1.33,-dx*b*1.33
        o+='C'+T.P((a[0]+dx*.12+nx,a[1]+dy*.12+ny))+' '+T.P((a[0]+dx*.88+nx,a[1]+dy*.88+ny))+' '+T.P(c)
    return f'<path fill="{col}" d="{o}Z"/>'
def cacho(col,x,y,r,a0,voltas,w,**k):
    """caracol: arco que fecha para dentro"""
    pts=[];n=6
    for i in range(n+1):
        t=i/n; a=math.radians(a0+voltas*360*t); q=r*(1-.45*t); pts.append(f'{x+q*math.cos(a):.1f},{y+q*math.sin(a):.1f}')
    return mecha(col,' '.join(pts),w,**k)
def sym(meia):
    """contorno simétrico a partir da metade esquerda (do alto ao queixo)"""
    q=meia.split(); r=[mir(t) for t in q[1:-1]][::-1]; return ' '.join(q+r+[q[0]])
def op(s,o): return s.replace('<path ',f'<path opacity="{o}" ',1)
def corta(cid,forma,*a): return f'<clipPath id="clip-{cid}"><path d="{path(forma)}"/></clipPath><g clip-path="url(#clip-{cid})">'+''.join(a)+'</g>'

ORELHA='470,445! 440,425 408,434 394,468 399,512 418,546 446,562 480,556!'
def orelhas(c):
    o=''
    for m in(False,True):
        s=mir(ORELHA.replace('!','')) if m else ORELHA.replace('!','')
        t=s.split(); s=' '.join([t[0]+'!']+t[1:-1]+[t[-1]+'!'])
        o+=F(c['sk2'],s)+mecha(c['sk3'],'446,452 418,462 412,492 424,520',12,m=m,fim=.3)+mecha(c['sk3'],'432,492 446,506 440,530',10,m=m)
    return o
def cabeca(c,nome,forma,sombra,extra=''):
    return orelhas(c)+F(c['sk'],forma)+corta(nome+'-rosto',forma,sombra,
        # lado de sombra e queixo
        op(F(c['sk2'],'826,400! 798,500 770,572 724,626 672,660 622,692! 850,720!'),.6),
        op(E(c['blush'],503,545,38,22).replace('<ellipse','<path',0),1).replace('<ellipse ','<ellipse opacity=".32" '),
        E(c['blush'],751,545,38,22).replace('<ellipse ','<ellipse opacity=".32" '),extra)
def pescoco(c,l=73):
    a,b=CX-l,CX+l
    return F(c['sk'],f'{a},600! {b},600! {b},752! {b+44},800! 720,890! 534,890! {a-44},800! {a},752!')+F(c['sk3'],f'{a},600! {b},600! {b},690! {CX+l*.55:.0f},716 {CX},724 {CX-l*.55:.0f},716 {a},690!')

EYE=T.EYE; LASH=T.LASH
LASHM='468,456! 474,436 497,420 526,414 554,420 573,437 582,459! 577,461 572,456! 560,440 543,431 524,428 505,432 490,441 480,460!'
def olhos(c,nome,tipo='f',dy=0,ey=1.0,cilios=()):
    """olhos abertos. ey achata a altura do olho"""
    o=''
    g=lambda s:' '.join((lambda a,q:f'{a[0]},{464+(float(a[1])-464)*ey+dy:.1f}{q}')(t.rstrip('!').split(','),'!' if t.endswith('!') else '') for t in s.split())
    for lado,m,cx in(('e',None,536),('d',1250,718)):
        k=dict(mir=m); cid=f'{nome}-olho-{lado}'; y=464+dy
        o+=f'<clipPath id="clip-{cid}"><path d="{path(g(EYE),**k)}"/></clipPath>'+F('#fffdfb',g(EYE),**k)+f'<g clip-path="url(#clip-{cid})">'
        o+=E(c['ir'][0],cx,y,34,39)+E(c['ir'][1],cx,y-3,32,35)+F(c['ir'][2],f'{cx-31},{y+10}! {cx-16},{y+1} {cx},{y-2} {cx+16},{y+1} {cx+31},{y+10}! {cx+22},{y+29} {cx},{y+37} {cx-22},{y+29}')+E(c['ir'][3],cx,y+24,16,11)+E(c['ir'][4],cx,y,12.5,14.5)+E('#fff',cx+4,y-15,9)+E('#fff',cx-13,y+13,4)
        o+=op(F('#cdbfc6',g('470,470! 484,448 505,435 526,430 552,436 580,460! 570,410! 470,410!'),**k),.5)+'</g>'
        o+=F(c['ink'],g(LASH if tipo=='f' else LASHM),**k)
        o+=mecha(c['sk3'],mir('482,420 524,398 566,416',1250) if m else '482,420 524,398 566,416',6,op=.75) if dy==0 else mecha(c['sk3'],mir(f'482,{424+dy} 524,{404+dy} 566,{420+dy}',1250) if m else f'482,{424+dy} 524,{404+dy} 566,{420+dy}',6,op=.75)
        for s in cilios: o+=mecha(c['ink'],mir(s,1250) if m else s,9,pico=.1,ini=.8)
    return o
def sobr(c,s=T.BR,dy=0,esq=0,dir_=0): return F(c['brow'],s,dy=dy+esq)+F(c['brow'],s,mir=1250,dy=dy+dir_)
BRS='466,394! 486,368 514,353 546,351 575,360! 584,369 576,378! 546,368 516,370 490,383'
BRM='454,394! 478,364 514,350 552,354 581,367! 593,382 583,394! 550,380 514,377 484,384'
def sorriso(c,dy=0): return F(c['lip'],'565,582! 564,577 569,577! 597,588 627,591 657,588 685,577! 690,577 689,582! 662,598 627,603 592,598',dy=dy)+op(mecha(c['sk3'],f'604,{622+dy} 627,{627+dy} 650,{622+dy}',7),.8)
def dentes(c,s,cid,labio=7,lingua=True):
    d=path(s); return f'<clipPath id="clip-{cid}"><path d="{d}"/></clipPath><path fill="#6d2a35" d="{d}"/><g clip-path="url(#clip-{cid})">'
def fundo(c,*a): return f'<rect width="400" height="480" fill="{c["bg"][0]}"/><circle cx="200" cy="232" r="207" fill="{c["bg"][1]}"/>'+''.join(a)
def svg(b,vb='0 0 400 480'): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}">{b}</svg>\n'
