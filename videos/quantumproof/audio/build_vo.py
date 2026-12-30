# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "soundfile"]
# ///
"""Cuts audio/vo/narrator.mp3 at its pauses and lands each phrase in film time -> audio/vo.wav"""
import subprocess
from pathlib import Path
import numpy as np, soundfile as sf
A=Path(__file__).parent;SR=48000;DUR=52
P=[(0,2.03,.25,'December 2026'),(2.55,4.46,2.4,'Bittensor goes quantum-proof'),(4.85,7.85,4.5,'Built to stop'),(8.34,9.59,8.7,'And it holds'),
(10.02,11.47,10.15,'The AI reviewer says'),(11.78,12.61,11.75,'vulnerable'),(13.15,14.51,13.05,'34 minutes later'),(14.79,15.98,14.55,'it goes in anyway'),(16.45,17.98,16.05,'Then a fix'),(18.46,19.72,17.9,'They ship'),
(20.39,21.53,20.25,'December 30th'),(21.97,23.02,28.4,'Oh no'),(23.40,25.84,29.95,'230,000'),(26.28,26.82,32.6,'Gone'),(27.22,29.59,33.4,'37 million'),(30.12,30.77,36.25,'Meanwhile'),
(31.13,32.61,40.05,'Quantum computers used'),(33.0,33.6,41.65,'Zero'),(34.0,34.95,42.5,'Quantum-proof'),(35.28,36.56,43.55,'Not laptop-proof'),(36.98,41.4,46.35,'The co-founder')]
r=subprocess.run(['ffmpeg','-v','error','-i',str(A/'vo/narrator.mp3'),'-af','highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-17:TP=-2','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True)
x=np.frombuffer(r.stdout,np.float32);o=np.zeros(DUR*SR);prev=0
for a,b,t,n in P:
    a=max(0,a-.05);s=x[int(a*SR):int((b+.09)*SR)].copy();f=int(.02*SR);s[:f]*=np.linspace(0,1,f);s[-f*3:]*=np.linspace(1,0,f*3)
    at=max(0,t-.05);i=int(at*SR);o[i:i+len(s)]+=s;print(f'{t:6.2f} gap {at-prev:5.2f} {"OVERLAP" if at-prev<-.1 else ""} {n}');prev=at+len(s)/SR
sf.write(A/'vo.wav',o,SR)
