"""Ferramentas de traço: pontos suaves viram curvas SVG. Desenho em 1254x1254, gravado em 400x480."""
import math, os, re, sys, numpy as np
S,TX,TY=.43,200-627*.43,10.5
def setmap(s,tx,ty):
    global S,TX,TY; S,TX,TY=s,tx,ty
def f(v):
    r=f'{v:.1f}'.rstrip('0').rstrip('.'); return '0' if r in('-0','') else r
def P(p): return f(p[0]*S+TX)+' '+f(p[1]*S+TY)
def hobby(pts):
    n=len(pts)-1
    if n==1: return None
    z=[complex(*p) for p in pts]; d=[abs(z[i+1]-z[i]) for i in range(n)]
    psi=[0]*(n+1)
    for i in range(1,n): psi[i]=np.angle((z[i+1]-z[i])/(z[i]-z[i-1]))
    A=np.zeros((n+1,n+1)); b=np.zeros(n+1)
    A[0,0]=1;A[0,1]=1; b[0]=-psi[1]; A[n,n]=1;A[n,n-1]=1
    for i in range(1,n):
        A[i,i-1]=1/d[i-1]; A[i,i]=2/d[i-1]+2/d[i]; A[i,i+1]=1/d[i]; b[i]=-(2*psi[i]/d[i-1]+psi[i+1]/d[i])
    th=np.linalg.solve(A,b); out=[]
    rho=lambda a,b:min(1.6,(2+math.sqrt(2)*(math.sin(a)-math.sin(b)/16)*(math.sin(b)-math.sin(a)/16)*(math.cos(a)-math.cos(b)))/(1+.5*(math.sqrt(5)-1)*math.cos(a)+.5*(3-math.sqrt(5))*math.cos(b)))
    for i in range(n):
        t=th[i]; ph=-psi[i+1]-th[i+1]; e=z[i+1]-z[i]
        c1=z[i]+e*np.exp(1j*t)*rho(t,ph)/3; c2=z[i+1]-e*np.exp(-1j*ph)*rho(ph,t)/3
        out.append(((c1.real,c1.imag),(c2.real,c2.imag),pts[i+1]))
    return out
def parse(s,mir=None,dx=0,dy=0):
    r=[]
    for t in s.split():
        c=t.endswith('!'); x,y=map(float,t.rstrip('!').split(','))
        r.append(((mir-x if mir else x)+dx,y+dy,c))
    return r
def path(s,close=True,**k):
    """'x,y' = ponto suave, 'x,y!' = quina, ';' separa subcaminhos"""
    out=[]
    for sub in s.split(';'):
        q=parse(sub,**k); pts=[a[:2] for a in q]; cor=[a[2] for a in q]
        if close and pts[0]!=pts[-1]: pts.append(pts[0]); cor.append(True)
        cor[0]=cor[-1]=True; o='M'+P(pts[0]); a=0
        for i in range(1,len(pts)):
            if cor[i]:
                h=hobby(pts[a:i+1])
                if h is None: o+='L'+P(pts[i])
                else: o+=''.join('C'+P(u)+' '+P(v)+' '+P(w) for u,v,w in h)
                a=i
        out.append(o+('Z' if close else ''))
    return ''.join(out)
def F(col,s,**k): return f'<path fill="{col}" d="{path(s,**k)}"/>'
def ST(col,w,s,**k): return f'<path fill="none" stroke="{col}" stroke-width="{f(w*S)}" stroke-linecap="round" stroke-linejoin="round" d="{path(s,close=False,**k)}"/>'
def E(col,x,y,rx,ry=None):
    if ry is None: return f'<circle cx="{f(x*S+TX)}" cy="{f(y*S+TY)}" r="{f(rx*S)}" fill="{col}"/>'
    return f'<ellipse cx="{f(x*S+TX)}" cy="{f(y*S+TY)}" rx="{f(rx*S)}" ry="{f(ry*S)}" fill="{col}"/>'
def G(id,*a): return f'<g id="{id}">'+''.join(a)+'</g>'

LASH='460,428! 469,431 479,430! 499,415 522,408 546,413 563,428 573,444 575,449! 574,452 571,452! 558,437 542,427 524,424 505,428 490,438 481,451 479,464! 474,457 473,447! 463,440'
EYE='526,422 552,429 569,447 573,467 564,491 543,503 520,501 498,487 482,464 484,443 502,428 526,422'
BR='462,384! 487,369 517,362 550,367 576,376! 585,385 576,392! 545,382 514,377 487,379'
