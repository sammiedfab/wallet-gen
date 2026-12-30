# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""Afrobeats-style bed, 112 BPM, 112 beats, F minor. 3-3-4-2-4 rim, shaker, log drum, keys."""
import json,os,sys
from pathlib import Path
sys.path.insert(0,str(Path(os.environ["MOTION_REEL_SKILL"])/"scripts"))
from dsp import *
import soundfile as sf
F=Path(__file__).resolve().parent.parent
BPM=112;DUR=60.0;b=Bus(DUR,BPM);d=Bus(DUR,BPM);seed(7)
def log(note,l=.5):
    n=int(l*SR);t=tvec(n);f=hz(note)*(1+.5*np.exp(-t/.02))
    return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR+.8*np.sin(2*np.pi*np.cumsum(f*2)/SR)*np.exp(-t/.05)))*np.exp(-t/.2)*np.clip((l-t)/.03,0,1)
def rim():
    n=int(.09*SR);t=tvec(n);return (np.sin(2*np.pi*1650*t)+.6*np.sin(2*np.pi*820*t))*np.exp(-t/.016)
def shk():
    n=int(.08*SR);t=tvec(n);return filt(rng.standard_normal(n),"highpass",5500)*np.sin(np.pi*np.clip(t/.08,0,1))**2
CH=[["F3","C4","Eb4","Ab4"],["Db3","Ab3","C4","F4"],["Ab3","Eb4","G4","C5"],["Eb3","Bb3","D4","G4"]]
RT=["F1","Db1","Ab1","Eb1"]
up=lambda n:n[:-1]+str(int(n[-1])+1)
MEL=[(0,"C5"),(.75,"Eb5"),(1.5,"F5"),(2.75,"Eb5"),(3.5,"C5")]
def on(u): # drums, bass, keys, lead
    if u<4: return 0,0,1,0
    if u<8: return .6,0,1,0
    if u<50: return 1,1,1,u>=20
    if u<56: return 0,0,0,0
    if u<60: return .6,0,1,0
    if u<70: return .7,1,.8,0
    if u<96: return 1,1,1,1
    if u<106: return .5,.7,1,0
    return 1,1,1,1
k_=kick();c_=clap(True)
for bar in range(28):
    u0=bar*4;c=CH[bar%4];r=up(RT[bar%4])
    for s in range(16):
        u=u0+s/4;dr,ba,ke,le=on(u)
        if u>=110:continue
        if dr:
            if s in(0,4,8,12):d.add(k_,u,.75*dr)
            if s in(3,6,10,12) :d.add(rim(),u,.3*dr,.25)
            if s in(4,12) and dr==1:d.add(c_,u,.22)
            b.add(shk(),u+(.03 if s%2 else 0),(.2 if s%4==2 else .11)*dr,-.3)
        if ba and s in(0,3,6,11,14):b.add(log(r if s!=14 else up(r),.45),u,.42*ba)
        if ke and s in(0,3,6,10):b.add(keys(c,.5),u,.27*ke,.1 if s%2 else -.1)
    for o,n in MEL:
        if on(u0+o)[3] and bar%2 and u0+o<108:b.add(ks_pluck(hz(n),.6,.7,.1),u0+o,.2,.3)
b.add(riser(60/BPM*2),46+2,.13)
for i,n in enumerate(["F2"]):b.add(pad_chord(["F2","C3"],6*60/BPM,(250,700)),50,.22)
b.add(keys(["F3","C4","Ab4","C5"],2.5),110,.45);b.add(k_,110,.7)
x=b.x[:,:b.n];x=reverb(x,.16)+d.x[:,:d.n]
x[:,-SR//3:]*=np.linspace(1,0,SR//3);x*=.7/np.abs(x).max()
sf.write(F/"audio/music.wav",x.T,SR)
p=60/BPM;n=112
json.dump(dict(bpm=BPM,period=p,offset=0.0,beats=[round(i*p,5) for i in range(n)],downbeats=[round(i*p,5) for i in range(0,n,4)],detected=[],
 sections=[dict(name="hook",start=0,end=8*p),dict(name="main",start=8*p,end=96*p),dict(name="end",start=96*p,end=DUR)],
 bar_energy=[float(np.sqrt((x[:,int(i*4*p*SR):int((i+1)*4*p*SR)]**2).mean())) for i in range(28)]),open(F/"beats.json","w"))
