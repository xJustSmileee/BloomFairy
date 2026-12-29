# Vorlage: Ackerstueck aus 2 x 2 Feldern, 8 Furchen, genau 2:1
import numpy as np, sys
from PIL import Image, ImageFilter
S=1254; H=520; my=S/2; y,x=np.mgrid[0:S*2,0:S*2]/2.0; a=(x-S/2)/H; b=(y-my)/(H/2)        # a=(u+v)/1, b=(u-v): u,v in -.5...5
u=(a+b)/2; v=(a-b)/2; innen=(abs(u)<.5)&(abs(v)<.5)
p=(v+.5)*8*2*np.pi; hoehe=.5-.5*np.cos(p); steil=np.sin(p)
l=.62+.22*hoehe+.13*steil; c=np.array([150,98,62])[None,None]*(l[...,None]*1.15)
o=np.zeros((S*2,S*2,4),'uint8'); o[...,:3]=c.clip(0,255); o[...,3]=innen*255
Image.fromarray(o).resize((S,S),Image.LANCZOS).save(sys.argv[-1])
