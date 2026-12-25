"""Leva as peças dos seis para o app: python3 app.py ../../app/core/call-art.js   (precisa de numpy)
Três contas deixam o arquivo pequeno sem mexer no desenho: curvas em passos relativos com uma casa decimal; as outras versões
de cada pessoa viram só uma troca de cores, conferida aqui; e bocas e sobrancelhas viram listas de números com a mesma estrutura,
para o app passar de uma à outra ponto por ponto (ver call-faces.js)."""
import sys,re,json
import traco as T
from base import path,mecha
import variacoes, rosto
NOMES=('maya','kai','zoe','finn','clari','diego')
NUM=re.compile(r'-?\d*\.?\d+')

# ---- caminhos
def partes_do(d): return [(c,[float(x) for x in NUM.findall(a)]) for c,a in re.findall(r'([A-Za-z])([^A-Za-z]*)',d)]
def curto(v):
    s=('%.1f'%(v/10)).rstrip('0').rstrip('.'); s='0' if s in('-0','') else s
    return re.sub(r'^(-?)0\.',r'\1.',s)
def junta(ns):
    o=''
    for v in ns:
        s=curto(v); o+=(' ' if o and s[0]!='-' and not(s[0]=='.' and '.' in re.split(r'[ -]',o)[-1]) else '')+s
    return o
def aperta(d):
    p=partes_do(d)
    if any(c not in 'MCLZ' for c,_ in p): return d
    o='';x=y=0;ant='';ini=(0,0)
    for c,a in p:
        a=[round(v*10) for v in a]
        if c=='M': x,y=a; ini=(x,y); o+='M'+junta(a)
        elif c=='Z': o+='z'; x,y=ini
        elif c=='L':
            for i in range(0,len(a),2): o+=('l' if ant!='l' else ' ')+junta([a[i]-x,a[i+1]-y]); x,y=a[i],a[i+1]
        else:
            for i in range(0,len(a),6):
                r=[a[i+j]-(x if j%2==0 else y) for j in range(6)]; s=junta(r); o+='c'+s if ant!='C' and i==0 else ('' if s[0]=='-' else ' ')+s; x,y=a[i+4],a[i+5]
        ant=c
    return o
def limpa(s):
    s=re.sub(r' d="([^"]*)"',lambda m:f' d="{aperta(m[1])}"',s)
    s=re.sub(r'="(-?\d+\.\d*?)0+"',lambda m:'="'+m[1].rstrip('.')+'"',s); s=re.sub(r'(?<=[" ])(-?)0\.(?=\d)',r'\1.',s)
    # g sem atributo útil (só id) não faz nada
    s=re.sub(r'<g id="[^"]*">(.*?)</g>',lambda m:m[1] if '<g' not in m[1] else m[0],s) if '<g id=' in s and s.count('<g')==s.count('<g id=') else s
    return s
# ---- cores das outras versões
COR=re.compile(r'#[0-9a-fA-F]{3,6}\b')
def cores(a,b):
    """b é a com outras cores (e talvez um enfeite no fim): devolve a troca e o enfeite"""
    m={};pos=0;ia=[(x.start(),x.end()) for x in COR.finditer(a)];ib=[(x.start(),x.end()) for x in COR.finditer(b)][:len(ia)]
    for (i,j),(k,l) in zip(ia,ib):
        x,y=a[i:j],b[k:l]; assert m.setdefault(x,y)==y,(x,y,m[x])
    r=COR.sub(lambda q:m[q[0]],a); assert b.startswith(r),'a forma mudou'
    return {x:y for x,y in m.items() if x.lower()!=y.lower()},b[len(r):]
# ---- bocas e sobrancelhas em números
def aplica(tr,pts):
    """assa translate/rotate/scale nos pontos"""
    for op_,a in reversed(re.findall(r'(\w+)\(([^)]*)\)',tr or '')):
        a=[float(x) for x in NUM.findall(a)]
        if op_=='translate': pts=[(x+a[0],y+(a[1] if len(a)>1 else 0)) for x,y in pts]
        elif op_=='scale': pts=[(x*a[0],y*(a[1] if len(a)>1 else a[0])) for x,y in pts]
        else:
            t=T.math.radians(a[0]);cx,cy=(a+[0,0])[1:3];c,s=T.math.cos(t),T.math.sin(t); pts=[(cx+(x-cx)*c-(y-cy)*s,cy+(x-cx)*s+(y-cy)*c) for x,y in pts]
    return pts
def curvas(d,tr=''):
    """tudo vira curva: M e depois C; devolve a lista de pontos"""
    pts=[]
    for c,a in partes_do(d):
        q=list(zip(a[::2],a[1::2]))
        if c=='M': pts+=q
        elif c=='C': pts+=q
        elif c=='L':
            for b in q: p=pts[-1]; pts+=[(p[0]+(b[0]-p[0])/3,p[1]+(b[1]-p[1])/3),(p[0]+(b[0]-p[0])*2/3,p[1]+(b[1]-p[1])*2/3),b]
    return aplica(tr,pts)
def plano(pts): return [round(v*10) for p in pts for v in p]
def racha(pts,i):
    """parte ao meio a curva número i, sem mudar o desenho"""
    k=1+3*i; p0,p1,p2,p3=pts[k-1],pts[k],pts[k+1],pts[k+2]; m=lambda a,b:((a[0]+b[0])/2,(a[1]+b[1])/2)
    a,b,c=m(p0,p1),m(p1,p2),m(p2,p3); d,e=m(a,b),m(b,c); return pts[:k]+[a,d,m(d,e),e,c,p3]+pts[k+3:]
def sobr(s): return plano([p for tr,d in re.findall(r'<path (?:transform="([^"]*)" )?fill="[^"]*" d="([^"]*)"',s) for p in curvas(d,tr)])
def boca(s):
    """contorno, dentes e língua de uma boca aberta"""
    g=re.match(r'<g transform="(rotate[^"]*)">',s); tr=g[1] if g else ''
    s=s.split('<path fill="#46291d"')[0].split('<g transform="translate')[0]
    dentro=re.search(r'</clipPath><path fill="([^"]*)" d="([^"]*)"',s); meio=re.search(r'<g clip-path[^>]*>(.*?)</g>',s)[1]; r=dict(l=curvas(dentro[2],tr),cor=dentro[1])
    st=re.search(r'stroke="([^"]*)" stroke-width="([^"]*)"',s); r['lab']=st[1]; r['w']=float(st[2])
    for cor,d in re.findall(r'<path fill="([^"]*)" d="([^"]*)"',meio):
        q=curvas(d,tr)
        if d.count('L')>=3 or re.search(r'M[^CL]*L',d): # dentes: reta em cima, reta do lado, a borda de baixo em 4 curvas
            if len(q)==1+3*5: q=racha(racha(q,3),2)
            assert len(q)==1+3*7,len(q); r['d']=q; r['cd']=cor
        else: assert len(q)==1+3*5,len(q); r['t']=q; r['ct']=cor
    return r
def desce(q,dy): return [(x,y+dy) for x,y in q]
def nos(pts,n=24):
    """a curva em muitos pontinhos"""
    o=[]
    for i in range(0,len(pts)-1,3):
        p0,p1,p2,p3=pts[i:i+4]
        for k in range(n): t=k/n;u=1-t; o.append(tuple(u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d for a,b,c,d in zip(p0,p1,p2,p3)))
    return o
def igual(d,tr='',linha=0):
    """a boca fechada com a mesma estrutura das abertas: 4 curvas em cima, da esquerda para a direita, e 6 embaixo, na volta.
    Assim o app passa de uma à outra ponto por ponto, sem trocar de desenho"""
    q=nos(curvas(d,tr)); e=min(range(len(q)),key=lambda i:q[i][0]); q=q[e:]+q[:e]; m=max(range(len(q)),key=lambda i:q[i][0]); a,b=q[:m+1],q[m:]+q[:1]
    if sum(y for _,y in a)/len(a)>sum(y for _,y in b)/len(b): a,b=b[::-1],a[::-1]
    if linha: # o contorno do lábio tem sempre a mesma grossura, fechado ou aberto: a forma encolhe por dentro o que a linha ocupa por fora
        acha=lambda ln,x:min(ln,key=lambda p:abs(p[0]-x))[1]; X0,X1=a[0][0],a[-1][0]; M=(X0+X1)/2; k=(X1-X0-linha*1.4)/(X1-X0)
        na=[(M+(x-M)*k,y+min(linha/2,max(0,acha(b,x)-y)/2)) for x,y in a]; b=[(M+(x-M)*k,y-min(linha/2,max(0,y-acha(a,x))/2)) for x,y in b]; a=na
        ponta=[((a[0][0]+b[-1][0])/2,(a[0][1]+b[-1][1])/2),((a[-1][0]+b[0][0])/2,(a[-1][1]+b[0][1])/2)]; a[0]=b[-1]=ponta[0]; a[-1]=b[0]=ponta[1]
    x0,x1=a[0][0],a[-1][0]; o=[a[0]]
    for ln,fr in((a,(0,.244,.5,.756,1)),(b,(1,.923,.744,.5,.256,.077,0))):
        ks=[min(range(len(ln)),key=lambda i:abs(ln[i][0]-(x0+(x1-x0)*f))) for f in fr]; ks[0],ks[-1]=0,len(ln)-1
        tg=lambda i,s:(lambda p,r:((r[0]-p[0]),(r[1]-p[1])))(ln[max(0,i-(s!=1)*2)],ln[min(len(ln)-1,i+(s!=-1)*2)])
        for u,v in zip(ks,ks[1:]):
            comp=sum(T.math.dist(ln[i],ln[i+1]) for i in range(u,v))/3
            def anda(p,t,s): n=T.math.hypot(*t) or 1; return (p[0]+s*t[0]/n*comp,p[1]+s*t[1]/n*comp)
            o+=[anda(ln[u],tg(u,1 if u==0 else 0),1),anda(ln[v],tg(v,-1 if v==len(ln)-1 else 0),-1),ln[v]]
    return o
def achata(q,y): return [(x,y) for x,_ in q]
def bigode(s):
    m=re.search(r'<g transform="(translate[^"]*)">',s); a=[float(x) for x in NUM.findall(m[1])] if m else [0,0,1,1]
    return [round(a[0],2),round(a[1],2),a[2],a[3] if len(a)>3 else a[2]]
def pessoa(n):
    vs=variacoes.versoes(n); p=vs[0]; b=p['boca']; o={}
    for k,a in(('fundo','f'),('cabelo-tras','t'),('corpo','c'),('cabeca','r'),('cabelo-frente','h')): o[a]=limpa(p[k])
    # olhos: os de lado são os abertos com a íris andando 5,6; no app ela anda sozinha
    ol={}
    for k in('abertos','meio','fechados','sorrindo','surpresos'):
        s=p['olhos'][k]
        if k in('abertos','surpresos'): s=re.sub(r'(<g clip-path="[^"]*">)(.*?)(<path (?:opacity="[^"]*" )?fill="[^"]*"(?: opacity="[^"]*")? d="[^"]*"/></g>)',r'\1<g class="ir">\2</g>\3',s); assert s.count('class="ir"')==2,(n,k)
        ol[k]=limpa(s)
    o['o']=ol
    so={k:sobr(v) for k,v in p['sobrancelhas'].items()}; assert len({len(v) for v in so.values()})==1; o['s']=so; o['cs']=re.search(r'fill="([^"]*)"',p['sobrancelhas']['normal'])[1]
    ab={k:boca(b[k]) for k in('meia','fala','bem','o','riso')}
    F_=ab['fala']; ab['meia'].setdefault('t',desce(F_['t'],8)); ab['o'].setdefault('d',desce(F_['d'],-9))
    # as fechadas: dentes e língua ficam achatados na beira do lábio, sem área
    for k in('ouve','sorri'):
        g=re.match(r'<g transform="(rotate[^"]*)">',b[k]); lab=re.search(r' d="([^"]*)"',b[k])[1]; st=re.search(r'^<path fill="#fff[^"]*" stroke="[^"]*" stroke-width="([^"]*)"',b[k]); l=igual(lab,g[1] if g else '',0 if st else 2.6); ys=[y for _,y in l]
        ab[k]=dict(l=l,w=float(st[1]) if st else 2.6,d=achata(F_['d'],min(ys)-1),t=achata(F_['t'],max(ys)+1))
        if st: o['cw']=re.search(r'fill="([^"]*)"',b[k])[1] # sorriso que mostra os dentes: o vão entre os lábios fica desta cor
    for k,v in ab.items(): assert len(v['l'])==31,(n,k,len(v['l']))
    o['b']={k:plano(v['l']+v['d']+v['t'])+[round(v['w']*10)] for k,v in ab.items()}
    o['cb']=[F_['cor'],F_['cd'],F_['ct'],F_['lab']]
    if n in('zoe','diego'): o['cr']=ab['riso']['cor']
    # as duas bocas fechadas, para as fotos; e, para o rosto que se mexe, a sombra do queixo (q) e a covinha do sorriso (k)
    fe={};fe_={}
    for k in('ouve','sorri'):
        s=b[k]
        if n=='diego': s=re.sub(r'<g transform="translate[^"]*">','',s).split('<path fill="#46291d"')[0]; 
        fe[k]=limpa(s);fe_[k]=s
    o['l']=fe; peles=lambda s:[limpa(x) for x in re.findall(r'<path [^>]*/>',s) if 'fill="%s"'%F_['lab'] not in x and 'stroke=' not in x]
    qx=[x for x in peles(fe_[ 'ouve']) if 'opacity' in x]; cv=[x for x in peles(fe_['sorri']) if 'opacity' not in x]
    if qx: o['q']=''.join(qx)
    if cv: o['k']=''.join(cv)
    v=re.findall(r'<path fill="%s" d="[^"]*"/>'%re.escape(vs[0]['boca']['ouve'].split('fill="')[-1][:7]),b['riso']) if n in('zoe','finn') else []
    if v: o['v']=limpa(''.join(v))
    if n=='diego':
        o['g']=limpa(re.search(r'(<path fill="#46291d".*)$',b['ouve'])[1]); o['gm']={k:bigode(b[k]) for k in b if k!='mbp'}
    # versões
    o['v2']=[]
    for v in vs[1:]:
        q={}
        for k,a in(('fundo','f'),('corpo','c'),('cabelo-frente','h')):
            m,e=cores(p[k],v[k])
            if m or e: q[a]=[m]+([limpa(e)] if e else [])
        for k in('cabelo-tras','cabeca'): assert v[k]==p[k]
        o['v2'].append(q)
    return o
def grava(saida):
    P={n:pessoa(n) for n in NOMES}
    corpo=json.dumps(P,ensure_ascii=False,separators=(',',':'))
    corpo=corpo.replace('\\"',"'") if "'" not in corpo else corpo
    t='/* SPDX-License-Identifier: CC-BY-SA-4.0 */\n/* Os seis personagens da ligação, peça por peça. Feito por tools/call-art/app.py: não edite à mão.\n   f fundo, t cabelo de trás, c corpo, r rosto, h cabelo da frente, o olhos, s sobrancelhas, b bocas em números, l lábios fechados das fotos, q queixo, k covinha, v2 outras versões */\n(typeof window!=="undefined"?window:globalThis).ArteGente='+corpo+';\nif(typeof module!=="undefined")module.exports=globalThis.ArteGente;\n'
    open(saida,'w').write(t); return P,t
if __name__=='__main__':
    P,t=grava(sys.argv[1]); import gzip
    for n,o in P.items(): print(n,len(json.dumps(o)),{k:len(json.dumps(v)) for k,v in o.items()})
    print('total',len(t),'com gzip',len(gzip.compress(t.encode())))
