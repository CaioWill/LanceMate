from base import *
from rosto import olhos_de,sobr_de,bocas_de
from finn import Q,lados
c=dict(sk='#dea77a',sk2='#c4865a',sk3='#a56840',blush='#d9654a',lip='#a8503f',ink='#231410',brow='#2f1d14',
 ir=['#33200f','#4a2d18','#80502b','#bd8650','#170d06'],h='#46291d',hs='#321a11',hd='#220f09',hl='#6f4630',hh='#99684a',
 bg=['#d9eab0','#b3d17c'],top='#3c5c8b',ts='#2b4670',td='#1f3556',tl='#6385b3',cr='#f6ead0',crs='#dcc9a2',crd='#c0aa7f',ouro='#f2c14e',os='#c98f22',g='#5e8a3f')
import math
raios=''.join(f'<path d="M0 0L{44*math.cos(a):.1f} {44*math.sin(a):.1f}"/>' for a in [i*math.pi/8 for i in range(16)])
bg=fundo(c,f'<g transform="translate(58 112)" fill="none" stroke="{c["g"]}"><circle r="50" stroke-width="9"/><circle r="43" stroke="#e9f3cf" stroke-width="2.500"/><g stroke-width="1.800">{raios}</g><circle r="8" fill="{c["g"]}" stroke="none"/><circle r="3" fill="#e9f3cf" stroke="none"/></g>',
 '<path d="M58 62V-4" stroke="#8a6a3c" stroke-width="4"/>',
 # painel de ferramentas
 '<g><rect x="312" y="34" width="96" height="186" rx="6" fill="#c99a5e"/><rect x="312" y="34" width="96" height="186" rx="6" fill="none" stroke="#a87b43" stroke-width="4"/>'+''.join(f'<circle cx="{x}" cy="{y}" r="1.900" fill="#a87b43"/>' for x in(326,344,362,380,396) for y in range(50,214,18)),
 '<g transform="translate(340 92)"><path d="M-6-8v62q0 8 6 8t6-8V-8z" fill="#8c98a5"/><path d="M-15-38q-5 24 9 32h12q14-8 9-32l-8 14H-7z" fill="#a9b5c1"/><circle cy="52" r="2.500" fill="#5d6873"/></g>',
 '<g transform="translate(378 66)"><rect x="-6" width="12" height="38" rx="5" fill="#d9593f"/><path d="M-6 9h12M-6 17h12" stroke="#b5432c" stroke-width="2"/><path d="M-2.500 38h5v36l-2.500 6-2.500-6z" fill="#a9b5c1"/></g>',
 '<g transform="translate(362 184)"><circle r="19" fill="none" stroke="#6b7480" stroke-width="7" stroke-dasharray="4.500 3"/><circle r="14" fill="none" stroke="#8c98a5" stroke-width="5"/><circle r="4" fill="#6b7480"/><path d="M0-13V13M-13 0H13" stroke="#8c98a5" stroke-width="3"/></g></g>',
 # bandeirola
 '<path d="M8 214h64l-14 18 14 18H8z" fill="#e8694a"/><path d="M18 232h28" stroke="#ffe3c0" stroke-width="5" stroke-linecap="round"/>')
tras=F(c['hd'],'436,320! 418,400 424,470 440,500! 814,500! 830,470 836,400 818,320!')
corpo=pescoco(c,92)
corpo+=F(c['cr'],'529,764! 470,794 390,824 276,858 188,902 138,974 116,1056 100,1142! 1154,1142! 1138,1056 1116,974 1066,902 978,858 864,824 784,794 725,764! 700,816 627,838 554,816')
corpo+=mecha(c['crs'],'520,768 556,828 627,856 698,828 734,768',26,ini=.7,fim=.7)+lados(lambda m:mecha(c['crs'],'232,930 208,1030 226,1150',42,m=m,fim=.9,pico=.8)+mecha(c['crd'],'262,900 244,960 250,1030',12,m=m)+linhas(c['crs'],14,'320,890 300,960 316,1040',m=m))
def alca(m):
    q=Q(m)
    return F(c['ts'],q('404,816! 476,790! 520,960! 440,990!'))+F(c['top'],q('410,814! 470,792! 512,958! 446,980!'))+ST(c['tl'],3,q('420,822 454,972'))+ST(c['tl'],3,q('466,804 502,950'))
corpo+=lados(alca)
corpo+=F(c['ts'],'418,944! 836,944! 850,1142! 404,1142!')+F(c['top'],'424,952! 830,952! 842,1142! 412,1142!')+ST(c['tl'],3,'434,964 820,964')
corpo+=F(c['ts'],'532,1024! 722,1024! 726,1142! 528,1142!')+F(c['tl'],'528,1018! 726,1018! 726,1034! 528,1034!')+F(c['top'],'538,1038! 716,1038! 720,1142! 534,1142!')
corpo+=F('#a9b5c1','668,1036! 664,980! 652,958 660,930! 672,952! 688,952! 700,930! 708,958 696,980! 692,1036!')+F('#8c98a5','680,1036! 680,952! 688,952! 700,930! 708,958 696,980! 692,1036!')+F('#d9593f','580,1036! 580,972! 606,972! 606,1036!')+F('#b5432c','594,1036! 594,972! 606,972! 606,1036!')
corpo+=lados(lambda m:(lambda x:E(c['os'],x,976,20)+E(c['ouro'],x,973,18)+E(c['os'],x,973,8))(1254-478 if m else 478))+op(mecha(c['td'],'424,980 440,1060 430,1150',18),.6)+op(mecha(c['td'],'830,980 814,1060 824,1150',18),.6)
forma=sym('627,150 540,166 474,225 442,320 437,455 441,515 456,574 488,626 538,664 586,684 627,688')
sombra=op(F(c['sk2'],'430,200! 830,200! 830,480! 816,450 810,400 792,350 762,316 700,302 660,306 627,300 580,308 530,300 490,322 462,360 446,410 438,470!'),.95)
barba=op(F(c['hd'],'430,540! 462,560 500,620 545,628 590,610 627,618 664,610 709,628 754,620 792,560 824,540! 800,700! 450,700!'),.11)
cab=cabeca(c,'diego',forma,sombra,barba)+T.F('#b87449','594,530! 601,532 603,540 614,547 627,551 640,547 651,540 653,532 660,530! 668,542 658,556 642,557 627,564 612,557 596,556 586,542')+mecha('#b87449','612,478 610,500 604,520',9)+op(mecha('#f0c497','630,474 629,504 633,530',11),.7)
ol=olhos_de(c,'diego','m',ey=.93)
so=sobr_de(c,'448,394! 474,358 512,342 552,346 582,360! 596,376 585,392! 550,376 514,374 484,386',dy=-4)
d='556,592! 590,602 627,604 664,602 698,592! 692,622 664,642 627,646 590,642 562,622'
rs=f'<clipPath id="clip-diego-riso"><path d="{path(d)}"/></clipPath><path fill="#6d2a2c" d="{path(d)}"/><g clip-path="url(#clip-diego-riso)">'+F('#e5786f','584,664! 602,632 627,625 652,632 670,664!')+F('#fffdfb','546,582! 708,582! 696,614! 627,622 558,614!')+f'</g><path fill="none" stroke="{c["lip"]}" stroke-width="3.400" stroke-linejoin="round" d="{path(d)}"/>'
# bigode: sobe e desce com a boca, abre no riso e fecha no "o"
bg0=''
for m in(False,True):
    q=Q(m); bg0+=F(c['h'],q('627,572! 610,562 588,566 566,580 540,594 520,588! 526,606 548,612 576,606 604,602 627,596!'))+mecha(c['hl'],q('612,574 588,576 562,590 540,600'),7)+mecha(c['hs'],q('622,590 600,594 576,600'),6)
BIG=dict(ouve=(0,1,1),sorri=(-1,1.03,1),meia=(-.6,1,1),fala=(-1.6,1,1),bem=(-2.6,.97,1),o=(-1.4,.9,1.04),mbp=(1,.98,.97),riso=(0,1,1))
def bigode(k):
    y,sx,sy=BIG[k]
    return bg0 if (y,sx,sy)==(0,1,1) else f'<g transform="translate({200*(1-sx):.2f} {262*(1-sy)+y:.2f}) scale({sx} {sy})">{bg0}</g>'
bo=bocas_de(c,'diego',riso=rs,dy=26,desce=dict(bem=-14,mbp=3,o=-3),bigode=bigode)
fr=lados(lambda m:F(c['hs'],Q(m)('446,330! 428,380 426,440 434,492! 456,482! 458,440 464,390 476,350!')))
ext='438,420 416,366 402,306 414,244 442,190 484,144 536,108 594,88 656,86 716,98 770,126 814,168 842,220 854,280 846,340 820,418'
fr+=ondas(c['h'],ext+' 806,380 784,330 742,304 696,296 652,304 606,294 560,304 516,300 480,330 460,376',.22)
import random; random.seed(4)
cs=[(452,300,30,200),(470,236,34,20),(516,180,36,220),(576,140,34,60),(640,128,36,250),(702,142,34,30),(756,178,36,200),(798,232,34,320),(818,298,30,140),(520,258,34,140),(582,220,34,300),(646,206,36,120),(708,228,34,330),(762,276,32,60),(560,284,24,40),(632,280,26,220),(694,288,22,60),(480,306,22,300),(436,364,20,80),(826,362,18,20)]
for i,(x,y,r,a) in enumerate(cs):
    fr+=cacho(c['hd'],x+3,y+4,r,a,.95 if i%2 else -.95,15,pico=.4)+cacho(c['h' if i%3 else 'hs'],x,y,r*.96,a,.9 if i%2 else -.9,13)+cacho(c['hl'],x-2,y-3,r,a+15,.5 if i%2 else -.5,8)
for x,y in((500,168),(566,122),(690,126),(752,164),(574,206),(640,190)): fr+=mecha(c['hh'],f'{x-16},{y+10} {x},{y-2} {x+18},{y+2}',5)
import roupa as R
partes=dict(fundo=R.diego_bg(c),**{'cabelo-tras':tras},corpo=R.diego_corpo(c),cabeca=cab,olhos=ol,sobrancelhas=so,boca=bo,**{'cabelo-frente':fr})
