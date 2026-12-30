# /// script
# requires-python = ">=3.10"
# dependencies = ["librosa>=0.10", "numpy", "scipy", "soundfile"]
# ///
"""Sneaky-cartoon bed, 120 BPM, 104 beats, D minor: tuba, pizzicato, brushes. Drops out while the door thinks."""
import json,os,sys
from pathlib import Path
sys.path.insert(0,str(Path(os.environ["MOTION_REEL_SKILL"])/"scripts"))
from dsp import *
import soundfile as sf
F=Path(__file__).resolve().parent.parent;BPM=120;DUR=52.0;b=Bus(DUR,BPM);seed(11)
piz={}
def pz(n):
    if n not in piz:piz[n]=ks_pluck(hz(n),.42,.55,0)
    return piz[n]
k=kick();h=hat();c=clap(True)
BASS=["D2","A1","D2","A1","G1","D2","A1","C#2"]
RIFF=[(0,"D4"),(.5,"F4"),(1,"A4"),(1.5,"G#4"),(2,"A4"),(3,"F4"),(3.5,"E4"),(4,"D4"),(4.5,"F4"),(5,"A#4"),(5.5,"A4"),(6,"G4"),(7,"E4"),(7.5,"C#4")]
def mode(u):
    if u>=40:u-=4
    elif u>=20:return "drive"
    if u<8:return "hero"
    if u<20:return "threat"
    if u<36:return "drive"
    if u<48:return "sneak"
    if u<55:return "off"
    if u<68:return "party"
    if u<76:return "sneak"
    if u<81:return "off"
    if u<98:return "party"
    return "off"
for u in range(104):
    m=mode(u)
    if m in("sneak","drive","party"):
        b.add(bass_note(BASS[u%8],.3,500),u,.32);b.add(h,u+.5,.14,.2)
        if m!="sneak":
            b.add(k,u,.5 if u%2==0 else .25)
            if u%2:b.add(c,u,.18)
        if m=="party":
            for n in("D4","F4","A4") if u%8<4 else ("C#4","E4","A4"):b.add(pz(n),u+.5,.2,.2)
    if m=="threat" and u<16:
        b.add(bass_note("D1" if u%4<3 else "D#1",.45,700),u,.4);b.add(k,u,.6);b.add(k,u+.5,.25)
for s in range(0,104,8):
    for o,n in RIFF:
        m=mode(s+o)
        if m in("sneak","drive","party") :
            b.add(pz(n),s+o,.42,-.2)
            if m=="party":b.add(pz(note_name(midi(n)+12)),s+o,.2,.3)
for i,ch in enumerate([["D3","A3","D4","F#4"],["G3","B3","D4","G4"]]):b.add(pad_chord(ch,2.0,(900,2600)),i*4,.3)
b.add(pad_chord(["D2","D3"],3,(200,900)),52,.1)
b.add(pad_chord(["D3","A3","D4","F#4"],2,1500),83.3,.25)
for n in("D3","A3","D4","F#4"):b.add(pz(n),102,.5)
b.add(k,102,.6)
x=reverb(b.x[:,:b.n],.12);x[:,-SR//4:]*=np.linspace(1,0,SR//4);x*=.7/np.abs(x).max();sf.write(F/"audio/music.wav",x.T,SR)
p=.5;json.dump(dict(bpm=120,period=p,offset=0.0,beats=[i*p for i in range(104)],downbeats=[i*p for i in range(0,104,4)],detected=[],sections=[dict(name="all",start=0,end=DUR)],bar_energy=[.2]*26),open(F/"beats.json","w"))
