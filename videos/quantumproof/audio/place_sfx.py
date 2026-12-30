# /// script
# requires-python = ">=3.10"
# dependencies = ["numpy", "soundfile"]
# ///
"""Places the sounds from the shared Drive folder "SFX Rensei uses the most" -> audio/sfx.wav.
The sounds it uses are in audio/sfx/."""
import subprocess
from pathlib import Path
import numpy as np, soundfile as sf
SR=48000;BEAT=.5;DUR=52.0;A=Path(__file__).parent
G='Granular, Transform, Move, Splash';B='Granular, Button, Select'
# beat, title, gain dB, align ('on' first sound | 'pk' loudest point), max seconds
CUES=[(0,'Impact, Sub, Drop.wav',0,'on',2.4),(2.5,f'{B} (25).wav',-1,'pk',1),(3,'Beatbox click — wyx.motion.mp3',-5,'pk',1),(3.5,'Beatbox click — wyx.motion.mp3',-5,'pk',1),
(8,'Impact, Wobbler, Sub, Drop.wav',-9,'on',1.8),(12,f'{G}  (71).wav',-1,'pk',1.2),(14,f'{G} (2).wav',-1,'pk',1.2),(16,'Enter.wav',-3,'pk',1),(18.9,'Gradient Wipe SFX — wyx.motion.mp3',-7,'pk',2),
(20,'Speed Transform.wav',-4,'pk',1.4),(23.5,f'{G} (2).wav',0,'pk',1.2),(23.6,'Glitch, Flicker, Text (30).wav',-10,'on',1),(26,'Granular combo — wyx.motion.mp3',-7,'pk',2),(29.5,f'{B} (33).wav',-1,'pk',1),(29.5,f'{B} (2).wav',-7,'pk',1),
(31.9,'Sliding Count Audio Extracted.wav',-8,'pk',1),(33.5,'Power Up (1 sec).wav',-6,'on',1.4),(35.5,'Sliding Count Audio Extracted.wav',-8,'pk',1),(36.8,f'{G} (2).wav',-1,'pk',1.2),(37.1,'Glitch, Flicker, Text (31).wav',-10,'on',.8),
(36,f'{G}, Warps — wyx.motion.mp3',-7,'on',1.4),(39,f'{B} (17).wav',-8,'on',1),(42,f'{B} (22).wav',-8,'on',1),(45,f'{B} (13).wav',-7,'on',1),(45.5,'4 type & delete.wav',-9,'on',1),
(50.9,'Riser granular — wyx.motion.mp3',-7,'pk',3),(51.05,'Glass Riser.wav',-7,'pk',2),(53.4,f'{G} 2 — wyx.motion.mp3',-4,'pk',1.5),
(55,'Number Count-Down&up (1).wav',-15,'on',3.3),(55.4,'Countdown, Spin, Numbers (3).wav',-12,'on',1),(57,'Countdown, Spin, Numbers (6).wav',-12,'on',1),(58.2,'Countdown, Spin, Numbers (7).wav',-12,'on',1),(59.8,'Countdown, Spin, Numbers (3).wav',-12,'on',1),
(63,f'{B} (25).wav',0,'pk',1),(66,'Speed Transform.wav',-4,'pk',1.4),(67.8,'Impact, Wobbler, Sub, Drop.wav',-11,'on',1.1),(70,f'{B} (34).wav',-8,'on',1),
(79.2,'Impact, Sub, Drop.wav',0,'on',2.4),(81,f'{B} (33).wav',-1,'pk',1),(81,f'{B} (2).wav',-8,'pk',1),(83,f'{G}  (71).wav',0,'pk',1.2),(88,'Granular combo — wyx.motion.mp3',-8,'pk',2),
*[(88.7+i*.3,f'{B} — wyx.motion.mp3',-13,'on',1) for i in range(5)],(98,'Enter.wav',-3,'pk',1)]
out=np.zeros((2,int(DUR*SR)));C={}
shift=lambda i,b:b+4 if i>=FIRST else b   # cues after the evidence cards sit 4 beats later
FIRST=next(i for i,c in enumerate(CUES) if c[0]==36)
for i,(beat,t,db,al,mx) in enumerate(CUES):
    beat=shift(i,beat)
    if t not in C:
        p=subprocess.run(['ffmpeg','-v','error','-i',str(A/'sfx'/t),'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True)
        x=np.frombuffer(p.stdout,np.float32).reshape(-1,2).T.astype(float);n=480
        e=np.sqrt((x[:,:x.shape[1]//n*n].reshape(2,-1,n)**2).mean((0,2)));lvl=np.sqrt(np.convolve(e**2,np.ones(5)/5,'same').max())
        C[t]=(x/lvl,int(np.argmax(e>e.max()*.05))*n,int(e.argmax())*n)
    x,on,pk=C[t];ref=pk if al=='pk' else on
    s0=int(beat*BEAT*SR)-(ref-on);seg=x[:,on:on+int(mx*SR)].copy();f=min(int(.12*SR),seg.shape[1]//3);seg[:,-f:]*=np.linspace(1,0,f)
    if s0<0:seg=seg[:,-s0:];s0=0
    m=min(seg.shape[1],out.shape[1]-s0);out[:,s0:s0+m]+=seg[:,:m]*.2*10**(db/20)
print('peak',np.abs(out).max(),'sounds used',len(C),'cues',len(CUES));out*=min(1,.9/np.abs(out).max());sf.write(A/'sfx.wav',out.T,SR)
