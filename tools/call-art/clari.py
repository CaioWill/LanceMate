"""Só as peças da Clari que faltavam. O resto dela é o desenho do Caio, em clari/, e não passa por aqui.
Mesmas medidas, cores e traço das peças dele: troca uma pela outra e nada mais se mexe."""
import os,re,glob
import traco as T
from base import *
from rosto import olhos_de,sobr_de,bocas_de
AQUI=os.path.join(os.path.dirname(os.path.abspath(__file__)),'clari')
c=dict(sk='#fdd4c4',sk2='#eab4a1',sk3='#eab4a1',lip='#de746e',ink='#191518',brow='#736c79',ir=['#aaa7bc','#7e7b8d','#b9b6ca','#e0dde8','#5f5b6b'],
 dentro='#70303c',ling='#e98a86',lipd='#b95650',br='#fffdfc',pal='#d9d3da',umbrilho=1,cov=0)
def dela(nome):
    s=open(os.path.join(AQUI,nome+'.svg')).read(); s=re.sub(r'^.*?<svg[^>]*>|</svg>\s*$','',s,flags=re.S); return s
partes={'fundo':dela('1-fundo'),'cabelo-tras':dela('2-cabelo-tras'),'corpo':dela('3-corpo'),'cabeca':dela('4-cabeca')}
antes=(T.S,T.TX,T.TY); T.setmap(.43,-69.6,-7.5)
BRC='462,384! 487,369 517,362 550,367 576,376! 585,385 576,392! 545,382 514,377 487,379'
novos_o=olhos_de(c,'clari','f',prega=False,so=('sorrindo','esq','dir','surpresos'))
novas_s=sobr_de(c,BRC,k=.85,so=('surpresa','preocupada'))
novas_b=bocas_de(c,'clari',lw=3,so=('bem','o','mbp'))
T.setmap(*antes)
partes['olhos']={**{k:dela('5-olhos-'+k) for k in('abertos','meio','fechados')},**novos_o}
partes['sobrancelhas']={**{k:dela('6-sobrancelha-'+k) for k in('normal','atenta','pensando')},**novas_s}
partes['boca']={**{k:dela('7-boca-'+k) for k in('ouve','sorri','meia','fala','riso')},**novas_b}
partes['cabelo-frente']=dela('8-cabelo-frente')
