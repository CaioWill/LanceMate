"""Fundos (uma ideia só, dentro do círculo, em tons próximos), pescoços e roupas."""
import math
from base import *
def q2(s): return ' '.join((lambda b:f'{1254-float(b.split(",")[0]):g},{b.split(",")[1]}')(t.rstrip('!'))+('!' if t.endswith('!') else '') for t in s.split())
Q=lambda m:(q2 if m else (lambda s:s))
def lados(fn): return fn(False)+fn(True)
CIRC='<clipPath id="clip-{n}-fundo"><circle cx="200" cy="232" r="207"/></clipPath>'
def cena(n,c,dentro,fora=''): return f'<rect width="400" height="480" fill="{c["bg"][0]}"/>'+CIRC.format(n=n)+f'<circle cx="200" cy="232" r="207" fill="{c["bg"][1]}"/><g clip-path="url(#clip-{n}-fundo)">{dentro}</g>{fora}'
def dentro_de(cid,forma,*a): return corta(cid,forma,*a)

def pescoco(c,l=72,t=58):
    a,b=CX-l,CX+l
    forma=f'{a},600! {a+3},690 {a-3},738 {a-t*.35:.0f},776 {a-t},808! {a-t*.6:.0f},930! {b+t*.6:.0f},930! {b+t},808! {b+t*.35:.0f},776 {b+3},738 {b-3},690 {b},600!'
    o=F(c['sk'],forma)
    o+=op(F(c['sk2'],f'{b},600! {b-3},690 {b+3},738 {b+t*.35:.0f},776 {b+t},808! {b+10},812 {b-14},780 {b-30},720 {b-34},640!'),.55)
    o+=corta(f'pescoco-{l}',forma,F(c['sk3'],f'{a-20},590! {b+20},590! {b+20},664! {CX+l*.55:.0f},706 {CX},720 {CX-l*.55:.0f},706 {a-20},664!'))
    o+=lados(lambda m:mecha(c['sk2'],'566,752 588,800 610,838',8,m=m)+mecha(c['sk2'],'500,822 556,830 606,850',9,m=m,pico=.7))
    return o
OMB='420,843 365,872 285,901 222,928 194,950 181,985 165,1055 147,1142!'       # ombro 
OMBM='410,836 340,864 262,890 200,918 166,948 148,1000 132,1065 114,1142!'     # ombro mais largo
def corpo(col,topo,omb=OMB):
    """topo = decote do lado esquerdo, do meio para o ombro"""
    e=topo+' '+omb; d=[t for t in q2(e).split()][::-1]
    # cada ponto espelhado mantém a própria quina
    return F(col,e+' '+' '.join(d))
def manga(c,m,larg=False):
    q=Q(m); k=-33 if larg else 0; s=lambda t:q(' '.join(f'{float(p.rstrip("!").split(",")[0])+k:g},{p.rstrip("!").split(",")[1]}'+('!' if p.endswith('!') else '') for p in t.split()))
    return op(F(c['ts'],s('147,1142! 165,1055 181,985 200,945! 204,1010 206,1080 214,1142!')),.8)+mecha(c['ts'],s('268,908 292,985 300,1060 296,1150'),8,ini=.4,fim=.9)+mecha(c['ts'],s('300,1096 330,1050 376,1020'),15,pico=.3)+mecha(c['ts'],s('298,1142 336,1104 392,1084'),13,pico=.3)
def canelado(cid,forma,cor,fio,linhas_,w=5): return F(cor,forma)+dentro_de(cid,forma,*[ST(fio,w,s) for s in linhas_])

# ------------------------------------------------------------------ MAYA
def maya_bg(c):
    a,b,d,e='#93d0be','#6fb5a2','#a3dac9','#5fa592'      # tons de menta
    o='<rect x="-10" y="20" width="420" height="440" fill="#86c8b6"/>'
    import random; r=random.Random(7)
    for base in(112,206,300):
        x=2
        while x<398:
            w=r.choice((12,14,16,19)); h=r.choice((50,56,62,66)); cor=r.choice((a,b,d,a,b,d,'#f3e3bd','#d98d5f' if r.random()<.6 else b))
            if r.random()<.12: x+=9; continue
            o+=f'<rect x="{x}" y="{base-h}" width="{w}" height="{h}" rx="2" fill="{cor}"/><path d="M{x} {base-h+10}h{w}M{x} {base-10}h{w}" stroke="{e}" stroke-opacity=".45" stroke-width="2.500"/>'; x+=w+1.5
        o+=f'<rect x="-10" y="{base}" width="420" height="10" fill="{e}"/><rect x="-10" y="{base+10}" width="420" height="5" fill="#4f9582" opacity=".45"/>'
    return cena('maya',c,o)
def maya_corpo(c):
    o=F(c['ts'],'526,752! 552,722 627,708 702,722 728,752! 700,800! 554,800!')+pescoco(c,66)
    o+=corpo(c['top'],'627,842! 560,836 512,806! 470,822')
    o+=lados(lambda m:manga(c,m))
    # ponto trança: uma corda no meio e uma fina de cada lado
    def corda(x,y0,w,h,n):
        s=op(ST(c['ts'],7,f'{x-w*1.25},{y0} {x-w*1.25},1150')+ST(c['ts'],7,f'{x+w*1.25},{y0} {x+w*1.25},1150'),.8)
        for i in range(n):
            y=y0+i*h; t=f'{x-w},{y} {x-w*.55},{y+h*.62} {x+w*.55},{y+h*.92} {x+w},{y+h*1.55}'
            s+=mecha(c['ts'],t,h*.86,ini=.5,fim=.5)+mecha(c['tl'],' '.join(f'{p[0]-1},{p[1]-5}' for p in P(t)),h*.52,ini=.45,fim=.45)
        return s
    o+=corda(627,868,30,46,6)+corda(500,868,18,34,8)+corda(754,868,18,34,8)
    # gola alta dobrada
    o+=F(c['ts'],'498,800! 560,846 627,860 694,846 756,800! 752,842! 694,880 627,892 560,880 502,842!')
    o+=F(c['td'],'556,716! 590,700 627,696 664,700 698,716! 690,760! 564,760!') if False else ''
    dobra='540,742! 566,772 627,786 688,772 714,742! 734,752 752,784 760,826! 700,860 627,870 554,860 494,826! 502,784 520,752'
    fios=[f'{CX+k*22:.0f},{744 if abs(k)>2 else 770} {CX+k*27:.0f},{815} {CX+k*30:.0f},880' for k in range(-5,6)]
    o+=canelado('maya-gola',dobra,c['tl'],c['top'],fios,8)
    o+=ST(c['top'],5,'544,747 567,772 627,786 687,772 710,747')
    return o
# ------------------------------------------------------------------ KAI
def kai_bg(c):
    esc,md,cl='#e0a53a','#eab548','#f7cf6d'
    o=''.join(f'<rect x="{x}" y="-10" width="3" height="480" fill="{md}"/>' for x in range(4,400,33))+'<rect x="-10" y="318" width="420" height="170" fill="#e9b244"/><rect x="-10" y="312" width="420" height="8" fill="#d99b30"/>'
    # cordão com lanternas, no mesmo espaço entre elas
    o+='<path d="M-10 62Q200 122 410 62" stroke="#c98527" stroke-width="3" fill="none"/>'
    def lant(x,y,s): return f'<g transform="translate({x} {y}) scale({s})"><path d="M0-14V0" stroke="#c98527" stroke-width="3"/><rect x="-13" width="26" height="6" rx="2" fill="#a4482f"/><path d="M-17 6h34q13 24 0 48h-34q-13-24 0-48z" fill="#e8704f"/><path d="M-17 6h12q-8 24 0 48h-12q-13-24 0-48z" fill="#f28c6a"/><path d="M-6 6q-8 24 0 48M6 6q8 24 0 48" stroke="#c9563a" stroke-width="2" fill="none"/><rect x="-13" y="54" width="26" height="6" rx="2" fill="#a4482f"/><path d="M0 60v12" stroke="#c98527" stroke-width="4"/></g>'
    o+=lant(54,100,1.02)+lant(346,100,1.02)
    return cena('kai',c,o)
def kai_corpo(c):
    o=''
    # capuz caído nas costas
    o=F(c['tdk'],'470,840! 452,786 492,738 560,720 627,716 694,720 762,738 802,786 784,840!')+o if False else F(c['tdk'],'486,850! 480,792 520,752 627,736 734,752 774,792 768,850!')+o
    o+=pescoco(c,76)
    o+=F('#fff6e4','627,868! 566,852 526,808 508,764! 470,790! 520,940! 734,940! 784,790! 746,764! 728,808 688,852')+ST('#dccbaa',6,'512,768 532,814 572,858 627,874 682,858 722,814 742,768')
    o+=corpo(c['top'],'627,930! 560,900 508,848 486,794! 450,814',OMBM)
    o+=lados(lambda m:manga(c,m,True))
    # abas do capuz, que se encontram no meio
    aba='517,748! 466,780 432,836! 470,900 540,944 627,966! 627,908! 574,890 530,850 511,800!'
    o+=lados(lambda m:F(c['ts'],Q(m)('432,836! 470,900 540,944 627,966! 627,986! 530,960 456,912 424,850!'))+F(c['tli'],Q(m)(aba))+mecha(c['top'],Q(m)('462,812 500,880 560,922 620,942'),16))
    o+=ST(c['ts'],6,'627,910 627,966')
    # bolso
    o+=F(c['ts'],'470,1056! 784,1056! 826,1142! 428,1142!')+F(c['tli'],'470,1050! 784,1050! 788,1062! 466,1062!')
    # cordões
    for x,y in((578,1026),(676,1046)): o+=E(c['tdk'],x,926,9)+ST('#fff6e4',11,f'{x},926 {x-6 if x<627 else x+6},{(926+y)//2} {x},{y}')+ST('#8d99a8',12,f'{x},{y+4} {x},{y+22}')
    return o
# ------------------------------------------------------------------ ZOE
def zoe_bg(c):
    # o círculo é o próprio disco
    o='<circle cx="200" cy="232" r="207" fill="#ef8a6c"/>'+''.join(f'<circle cx="200" cy="232" r="{r}" fill="none" stroke="{"#f6a083" if i%3 else "#fbb79c"}" stroke-width="{2 if i%3 else 4}"/>' for i,r in enumerate(range(199,96,-9)))
    o+='<g fill="#ffd0bb" opacity=".38"><path d="M200 232L-20 90V-20H60z"/><path d="M200 232L420 374V484H340z"/></g>'
    def nota(x,y,s,r): return f'<g transform="translate({x} {y}) rotate({r}) scale({s})" fill="#fff3e6"><ellipse cx="-11" cy="20" rx="8.500" ry="6.500" transform="rotate(-18 -11 20)"/><ellipse cx="15" cy="15" rx="8.500" ry="6.500" transform="rotate(-18 15 15)"/><path d="M-6.500 19V-15L23-21V14h-4V-9L-2.500-4.500V19z"/></g>'
    return cena('zoe',c,o,nota(42,140,1.05,-8)+nota(362,96,1.05,8))
def zoe_corpo(c):
    o=F(c['td'],'470,850! 490,770 530,734 627,718 724,734 764,770 784,850!')+pescoco(c,68)
    o+=F(c['cr'],'504,806! 550,876 627,902 704,876 750,806! 770,850! 800,1142! 454,1142! 484,850!')+ST(c['crs'],8,'506,812 552,881 627,907 702,881 748,812')
    o+=mecha(c['crs'],'540,960 556,1040 548,1142',13)+mecha(c['crs'],'716,950 700,1030 708,1142',13)
    # correntes
    o+=ST(c['os'],7,'514,768 550,808 586,841 627,854 668,841 704,808 740,768')+ST(c['ouro'],5,'514,766 550,806 586,839 627,852 668,839 704,806 740,766')
    o+=ST(c['ouro'],4,'500,756 530,826 572,902 627,950 682,902 724,826 754,756')+E(c['os'],627,962,22)+E(c['ouro'],627,959,19.5)+E(c['os'],627,959,7)
    def jaq(m):
        q=Q(m); s=F(c['top'],q('500,796! 462,824 '+OMB+' 476,1142! 480,1040 496,940 522,872!'))
        s+=manga(c,m)
        s+=F(c['ts'],q('522,872! 496,940 480,1040 476,1142! 444,1142! 450,1040 468,940 496,866!'))+ST(c['ouro'],5,q('516,880 492,944 477,1040 473,1142'))
        g=q('536,732! 502,748 480,782 478,824 494,866 522,888! 548,868! 530,834 524,796 532,764 548,742!')
        s+=F(c['ts'],q('478,824! 482,850 500,882 520,902! 546,872! 522,888 494,866!'))
        fi=[q(t) for t in('512,740 536,768','494,756 530,786','482,780 526,804','476,806 526,820','478,834 534,836','486,858 542,850','502,878 552,862')]
        return s+canelado('zoe-gola-'+('d' if m else 'e'),g,c['tl'],c['top'],fi,6)
    return o+lados(jaq)
# ------------------------------------------------------------------ FINN
def finn_bg(c):
    o='<rect x="-10" y="-10" width="420" height="330" fill="#8fcbec"/><circle cx="330" cy="188" r="50" fill="#d3e8dc"/><circle cx="330" cy="188" r="36" fill="#ffe08c"/>'
    nuv=lambda x,y,s:f'<path transform="translate({x} {y}) scale({s})" d="M-42 12a13 13 0 0 1 7-24 20 20 0 0 1 36-8 15 15 0 0 1 26 8 12.500 12.500 0 0 1 7 24z" fill="#e4f4fc"/>'
    o+=nuv(66,142,.62)+nuv(300,96,.5)
    o+='<rect x="-10" y="262" width="420" height="230" fill="#62add6"/><path d="M302 270h58M310 279h42M318 288h26" stroke="#ffe9a8" stroke-width="3.500" stroke-linecap="round"/>'
    for y,cor,am in((306,'#4d9bc9',9),(346,'#3f8dbc',11),(392,'#347fae',12)):
        d=f'M-40 {y}'+''.join(f'q20 {-am} 40 0t40 0' for _ in range(6)); o+=f'<path d="{d}V490H-40z" fill="{cor}"/><path d="{d}" fill="none" stroke="#d9f0fb" stroke-width="3.500" stroke-linecap="round"/>'
    return cena('finn',c,o)
def finn_corpo(c):
    o=F(c['td'],'462,850! 484,768 530,730 627,716 724,730 770,768 792,850!')+pescoco(c,76)
    tee='520,820! 562,866 627,884 692,866 734,820! 790,850! 806,1142! 448,1142! 464,850!'
    fx=''.join(mecha(c['li'],f'420,{y-16} 520,{y+4} 627,{y+12} 734,{y+4} 834,{y-16}',27,ini=1,fim=1) for y in(938,1004,1070,1136))
    o+=F(c['cr'],tee)+dentro_de('finn-listras',tee,fx)
    o+=ST(c['crs'],17,'526,826 566,872 627,890 688,872 728,826')+ST(c['cr'],10,'526,823 566,869 627,887 688,869 728,823')
    # colar: contas iguais, no mesmo espaço
    arco=amostra(P('524,768 550,796 584,827 627,842 670,827 704,796 730,768'),60); o+=ST('#7c4f2a',5,'526,770 550,796 584,827 627,842 670,827 704,796 728,770')
    for i in range(5,56,5):
        if abs(i-30)<4: continue
        o+=E('#b5793f' if (i//5)%2 else '#fff3d9',*arco[min(i,len(arco)-1)],8.5)
    o+=F('#d8c9a8','613,836! 641,836! 640,868 627,904! 614,868!')+F('#fffaf0','615,834! 639,834! 636,864 626,892! 617,864!')+ST('#7c4f2a',5,'614,838 640,838')
    def cam(m):
        q=Q(m); s=F(c['top'],q('506,800! 462,822 '+OMBM+' 474,1142! 478,1040 492,950 528,870!'))
        s+=manga(c,m,True)
        s+=F(c['ts'],q('528,870! 492,950 478,1040 474,1142! 512,1142! 512,1040 522,960 548,890!'))+ST(c['tl'],3,q('508,1142 508,1040 518,960 542,896'))
        # bolso
        s+=F(c['ts'],q('338,1016! 440,1016! 438,1142! 336,1142!'))+F(c['top'],q('343,1016! 435,1016! 433,1142! 341,1142!'))+F(c['ts'],q('334,1008! 444,1008! 444,1046! 389,1070! 334,1046!'))+F(c['tl'],q('334,1002! 444,1002! 444,1038! 389,1062! 334,1038!'))+E(c['cr'],1254-389 if m else 389,1036,7)
        # colarinho
        s+=F(c['td'],q('524,756! 476,800! 446,868! 508,914! 566,858! 540,812!'))+F(c['tl'],q('534,734! 508,748 486,772! 446,852! 506,898! 562,846! 540,806 532,768!'))+F(c['top'],q('530,750! 510,762 494,782! 460,848! 504,882! 548,842! 530,806 524,776!'))
        return s
    o+=lados(cam)
    return o+''.join(E(c['td'],x,y+2,8)+E(c['cr'],x,y,7.5) for x,y in((752,962),(762,1042)))
# ------------------------------------------------------------------ DIEGO
def diego_bg(c):
    # o círculo é a roda da bicicleta
    raios=''.join(f'<path d="M{200+15*math.cos(a+1.3*k):.1f} {232+15*math.sin(a+1.3*k):.1f}L{200+178*math.cos(a+.17*k):.1f} {232+178*math.sin(a+.17*k):.1f}"/>' for a in [i*math.pi/8 for i in range(16)] for k in(-1,1))
    o=f'<circle cx="200" cy="232" r="207" fill="#c3da94"/><g stroke="#9fbd72" stroke-width="1.700">{raios}</g><circle cx="200" cy="232" r="197" fill="none" stroke="#6d8b4d" stroke-width="20"/><circle cx="200" cy="232" r="203" fill="none" stroke="#587440" stroke-width="7" stroke-dasharray="9 6"/><circle cx="200" cy="232" r="182" fill="none" stroke="#f3f7e6" stroke-width="9"/><circle cx="200" cy="232" r="177" fill="none" stroke="#a9c27f" stroke-width="2"/>'
    return cena('diego',c,o)
def diego_corpo(c):
    o=pescoco(c,82,44)
    o+=corpo(c['cr'],'627,872! 566,856 516,802! 470,816',OMBM)
    k=dict(c,ts=c['crs']); o+=lados(lambda m:manga(k,m,True))
    o+=F(c['crs'],'502,800! 552,866 627,892 702,866 752,800! 738,792! 692,846 627,868 562,846 516,792!')+ST(c['crd'],3.5,'508,806 556,868 627,892 698,868 746,806')
    def alca(m):
        q=Q(m); s=F(c['ts'],q('392,850! 462,822! 496,900 512,990! 434,1002! 420,920'))+F(c['top'],q('400,847! 456,824! 488,900 502,986! 440,996! 428,920'))
        s+=ST(c['tl'],3,q('410,848 438,920 450,990'))+ST(c['tl'],3,q('448,830 480,902 493,982'))
        return s
    o+=lados(alca)
    bib='432,984! 822,984! 836,1060 846,1142! 408,1142! 418,1060!'
    o+=F(c['ts'],bib)+F(c['top'],'438,992! 816,992! 828,1062 838,1142! 416,1142! 426,1062!')+ST(c['tl'],3,'446,1004 808,1004')
    o+=F(c['ts'],'534,1050! 720,1050! 724,1142! 530,1142!')+F(c['tl'],'530,1042! 724,1042! 724,1058! 530,1058!')+F(c['top'],'540,1062! 714,1062! 718,1142! 536,1142!')+ST(c['tl'],3,'627,1064 627,1142')
    # fivelas: argola e botão
    def fiv(m):
        x=1254-474 if m else 474; X=x*.43+T.TX; Y=1006*.43+T.TY
        return f'<g transform="translate({f(X)} {f(Y)})"><path d="M-14-14h28l-6 18a9 9 0 0 1-16 0z" fill="none" stroke="{c["os"]}" stroke-width="5" stroke-linejoin="round"/><path d="M-14-15h28l-6 18a9 9 0 0 1-16 0z" fill="none" stroke="{c["ouro"]}" stroke-width="3.500" stroke-linejoin="round"/><circle cy="4" r="6.500" fill="{c["os"]}"/><circle cy="3" r="6" fill="{c["ouro"]}"/></g>'
    return o+lados(fiv)
