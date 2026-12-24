# Original market groove: hand-drum pattern + plucked string in D Hijaz, 104 bpm
import numpy as np, wave
sr=48000;T=60.0;N=int(sr*T);L=np.zeros(N+sr*2);R=np.zeros(N+sr*2);rng=np.random.default_rng(7)
beat=60/104;s16=beat/4
def add(t,x,g,pan=0):
    i=int(t*sr)
    if i>=N: return
    j=min(i+len(x),len(L));L[i:j]+=x[:j-i]*g*(1-pan)/1;R[i:j]+=x[:j-i]*g*(1+pan)
t=lambda d:np.arange(int(sr*d))/sr
def dum():x=t(.35);return np.sin(2*np.pi*(72*x+18*(1-np.exp(-x*28))))*np.exp(-x*11)
def tek():x=t(.12);n=rng.standard_normal(len(x));n=n-np.convolve(n,np.ones(6)/6,'same');return (n*.6+np.sin(2*np.pi*880*x)*.5)*np.exp(-x*45)
def shk():x=t(.05);n=np.diff(rng.standard_normal(len(x)+1));return n*np.exp(-x*70)
def pl(f,d=.9):
    p=int(sr/f);b=rng.uniform(-1,1,p);b=(b+np.roll(b,1))/2;n=int(sr*d);o=np.empty(n)
    k=0
    while k<n:
        m=min(p,n-k);o[k:k+m]=b[:m];b=.996*(.5*b+.5*np.roll(b,1));k+=p
    return o*np.minimum(1,(np.arange(n)[::-1])/(sr*.05))
D=146.83;sc=[0,1,4,5,7,8,10,12];f=lambda i:D*2**((sc[i%7]+12*(i//7))/12)
A=[(0,4),(3,5),(4,4),(6,2),(8,1),(10,2),(12,0)];B=[(0,7),(2,6),(4,5),(6,4),(8,5),(10,4),(12,2),(14,1)]
C=[(0,4),(2,4),(4,5),(6,4),(8,2),(11,1),(12,0)];bar=beat*4;nb=int(np.ceil(T/bar))
sec=lambda x: 0 if x<6.5 else 1 if x<29.4 else 2 if x<44.3 else 3
for b in range(nb):
    t0=b*bar;s=sec(t0)
    if t0>55.2: break
    for k in range(16):
        tt=t0+k*s16
        if tt>55.3: break
        if k in((0,6,8) if s else (0,8)):add(tt,dum(),.62)
        if s and k in(3,4,10,12,14):add(tt,tek(),.16 if k in(3,10,14) else .25,.2)
        if s>=1 and k%2==0:add(tt,shk(),.05,-.3)
    for k,n in (A if b%4 in(0,2) else B if b%4==1 else C):
        tt=t0+k*s16
        if tt<55.3:
            add(tt,pl(f(n)*(2 if s>=2 else 1)),.30,-.15)
            if s==3 or s==2: add(tt,pl(f(n)),.16,.25)
    if t0<55: add(t0,pl(D/2,2.2),.38);
add(55.3,dum(),.8);add(58.75,dum(),.8);add(58.75,pl(D,1.4),.4);add(58.75,pl(D*2,1.4),.3)
x=np.stack([L[:N],R[:N]],1);x=np.tanh(x*1.1);x*=.5/np.abs(x).max()
fo=np.ones(N);fo[-sr//2:]=np.linspace(1,0,sr//2);x*=fo[:,None]
w=wave.open('mus.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((x*32767).astype('<i2').tobytes());w.close()
