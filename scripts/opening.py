"""Render Three Knocks, the title music for Heart of the Jungle.
Run python3 scripts/opening.py from the project. Requires Python 3.10+,
NumPy, SciPy, FluidSynth 2, TimGM6mb and ffmpeg with libmp3lame.
The stereo render is shipped with the game. There are no runtime dependencies.
"""
from pathlib import Path
import ctypes as ct
import ctypes.util
import math
import subprocess
import numpy as np
from scipy import signal, ndimage

ASSETS = Path(__file__).resolve().parents[1] / 'assets'
FONT = b'/usr/share/sounds/sf2/TimGM6mb.sf2'
SR = 44100
N = 90 * SR
BEAT = 60 / 96
rng = np.random.default_rng(34573)
events = []
# Instrument, GM patch, stereo position. Middle C is MIDI 60.
parts = {
    'bow': (48, 49), 'pulse': (48, 39), 'melody': (48, 68), 'low': (42, 77), 'high': (49, 34),
    'horn': (60, 57), 'reply': (61, 71), 'brass': (61, 82), 'pipe': (73, 69),
    'reed': (69, 51), 'harp': (46, 41), 'keys': (8, 85),
    'bass': (43, 62), 'pizz': (45, 90), 'timp': (47, 63),
}
def note(part, beat, pitch, length, vel):
    # Let attacks breathe slightly around the beat.
    start = max(0, round(SR*(beat*BEAT+rng.normal(0, .008))))
    stop = start + round(length*BEAT*SR)
    strength = int(np.clip(vel+rng.normal(0, 1.8), 1, 126))
    events.extend([(start, part, pitch, strength), (stop, part, pitch, 0)])

def line(part, first_bar, pitches, vel, shift=0, gate=.98):
    beat = 4*first_bar
    for pitch, dur in pitches:
        if pitch:
            note(part, beat, pitch+shift, dur*gate, vel+(5 if beat%4==0 else 0))
        beat += dur

# D minor, a suspended 2nd above the three-note call, and an open fifth
# at the end to hand the player back to the in-game D pedal.
harmony = {
    'd': (38, 45, 53, 57, 62, 64), 'b': (34, 41, 53, 58, 62, 65),
    'f': (41, 48, 53, 57, 60, 65), 'c': (36, 43, 52, 55, 60, 64),
    'g': (31, 38, 50, 58, 62, 67), 'a': (33, 40, 52, 57, 61, 64),
    's': (33, 40, 52, 57, 62, 64), 'o': (38, 45, 50, 57, 62, 69)
}
chords = 'oobc' + 'dbfcgs' + 'dbfcga' + 'dbfcdbga' + 'bfcdgs' + 'dbgcdo'
assert len(chords) == 36
def levels(bar):
    if bar < 4: return 47 + bar*4
    if bar < 10: return 60 + bar-4
    if bar < 16: return 68 + (bar-10)*4
    if bar < 24: return 88
    if bar < 30: return 55 + (bar-24)*4
    return [91, 92, 97, 96, 99, 69][bar-30]

for bar, chord in enumerate(chords):
    b, v = bar*4, levels(bar)
    root, fifth, inner, mid, top, sky = harmony[chord]
    loud = 16 <= bar < 24 or 30 <= bar < 35
    last = bar == 35
    length = 1.34 if last else 3.94
    for p in (inner, mid, top):
        note('bow', b+.035, p, length, v-8)
    note('bass', b, root, length, v-5)
    if bar > 1:
        note('high', b+.06, sky, length, v-16)
    if bar < 10 or 24 <= bar < 30:
        for i, p in enumerate([root+12, fifth+12, top, inner+12, mid+12, sky+12, top, fifth+12]):
            if bar < 4 and i not in (0,2,4,7): continue
            note('harp', b+i*.5, p, 1.24, v+7-(i%4)*4)
        if 4 <= bar < 10:
            for u,p in [(0,root+12),(1.5,fifth+12),(2.5,root+12),(3.25,top)]:
                note('pizz', b+u, p, .32, 82)
    if 10 <= bar < 24 or 30 <= bar < 35:
        for i, p in enumerate([root,root+12,fifth,root+12,root,fifth,root+12,fifth]):
            accent = [12,-12,-3,8,2,-8,10,-12][i]
            note('low', b+i*.5, p, .39 if i in (0,3,6) else .265, v+accent)
            note('pulse', b+i*.5, p+24, .26, v-14+accent)
        for i,p in enumerate([top,sky,inner+12,mid+12]):
            note('pizz', b+i+.25, p, .26, v-2)
    if loud:
        for u,d in [(0,1.13),(1.5,.38),(2,1.22),(3.5,.4)]:
            note('brass', b+u, root+12, d, v-20)
            note('brass', b+u+.012, fifth+12, d, v-24)
        note('timp', b, root, 1.75, 102)
        note('timp', b+2.5, fifth, .68, 83)
    if bar in (9,15,23,29,33):
        for i in range(8):
            note('timp', b+2+i*.25, root if i%2==0 else fifth, .21, 47+i*8)
    if last:
        note('horn', b, 62, 1.06, 86)
        note('high', b, 74, 1.76, 61)

# Call and answer. The harp doubles the knocks, then the pipe takes over.
for j in (0,2):
    for off, p in [(0,62),(.5,69),(1.25,74)]:
        note('keys', j*4+.55+off, p-(2 if j else 0), 1.8, 67 if j else 83)
line('pipe', 1, [(62,1.5),(69,.5),(74,2.5),(72,.5),(69,.5),(65,.5),(67,2.75),(0,1.25)],76)
line('pipe', 4, [(62,1),(69,.5),(74,2),(76,.5),
                 (77,1.5),(76,.5),(74,1.5),(69,.5),
                 (72,2.5),(69,.5),(65,.5),(69,.5),
                 (67,2),(64,1),(0,1),
                 (62,.75),(65,.25),(67,1),(70,1.5),(69,.5),
                 (69,2.5),(0,1.5)], 84)
line('reed', 6, [(0,1),(60,1),(65,2),(64,1.5),(62,.5),(60,2),(58,2),(62,2),(64,3)], 65)
line('horn', 10, [(50,1),(57,.5),(62,2.5),(58,2),(53,1),(57,1),
                  (60,2.5),(57,1.5),(55,1),(60,.5),(64,2.5),
                  (62,1.5),(58,.5),(55,2),(57,2),(61,1),(64,1)], 78)
line('pipe', 12, [(72,1.5),(77,1.5),(76,.5),(72,.5),(79,3),(76,1),
                  (74,1.5),(77,.5),(79,1),(82,1),(81,2),(79,1),(76,1)], 76)
theme = [(62,1),(69,.5),(74,2),(76,.5), (77,1.5),(76,.5),(74,1),(69,1),
         (72,2),(69,.5),(72,.5),(77,1), (76,2.5),(72,.5),(67,1),
         (69,.75),(72,.25),(74,1.5),(69,.5),(65,1), (65,.5),(69,.5),(70,1),(74,2),
         (79,1.5),(77,.5),(74,1),(70,1), (69,1.5),(67,.5),(64,1),(61,1)]
line('horn', 16, theme, 103, -12)
line('melody', 16, theme, 98)
line('pipe', 16, theme, 66)
line('reply', 20, theme[15:], 78, -12)
# A more intimate variation for Julia, carried first by cor anglais.
lyric = [(65,1),(69,.5),(70,1.5),(69,1), (65,2.5),(64,.5),(65,1),
         (67,1.5),(64,.5),(60,1),(64,1), (62,2.5),(0,.5),(65,.5),(69,.5),
         (70,1.5),(74,.5),(77,1),(74,1), (76,2),(74,1),(69,1)]
line('reed', 24, lyric, 72)
line('low', 24, lyric, 77, -12)
line('keys', 24, lyric, 55, 12, .68)
finale = theme[:8]+[(79,1),(77,.5),(74,1.5),(70,1),
                   (72,.5),(76,.5),(79,1),(76,.5),(72,.5),(69,1),
                   (74,2.5),(69,.5),(62,1)]
line('horn', 30, finale, 111, -12)
line('melody', 30, finale, 102)
line('pipe', 30, finale, 78)
line('keys', 34, [(74,1),(81,.5),(86,2.5)], 76)

def orchestra():
    lib = ct.CDLL(ctypes.util.find_library('fluidsynth'))
    ptr, integer, string = ct.c_void_p, ct.c_int, ct.c_char_p
    def bind(name, *args, result=integer):
        fn = getattr(lib, name)
        fn.argtypes, fn.restype = args, result
        return fn
    st = bind('new_fluid_settings', result=ptr)()
    setint = bind('fluid_settings_setint',ptr,string,integer)
    for key in (b'synth.reverb.active', b'synth.chorus.active'):
        setint(st,key,0)
    bind('fluid_settings_setnum',ptr,string,ct.c_double)(st,b'synth.sample-rate',SR)
    synth = bind('new_fluid_synth',ptr,result=ptr)(st)
    sfid = bind('fluid_synth_sfload',ptr,string,integer)(synth,FONT,1)
    if sfid < 0: raise RuntimeError('TimGM6mb.sf2 unavailable')
    select = bind('fluid_synth_program_select',ptr,integer,integer,integer,integer)
    cc = bind('fluid_synth_cc',ptr,integer,integer,integer)
    play = bind('fluid_synth_noteon',ptr,integer,integer,integer)
    stop = bind('fluid_synth_noteoff',ptr,integer,integer)
    write = bind('fluid_synth_write_float',ptr,integer,ptr,integer,integer,ptr,integer,integer)
    # Render in separate sections to balance the orchestra before mastering.
    mix = np.zeros((N,2),dtype=np.float32)
    for names, level in [('bass low',.046),('high bow melody pulse',.061),('harp keys pizz',.034),
                         ('pipe reed',.047),('horn brass reply',.056),('timp',.036)]:
        channels = {p:i for i,p in enumerate(names.split())}
        for p,i in channels.items():
            patch, pan = parts[p]
            if select(synth,i,sfid,0,patch) != 0:
                raise RuntimeError(f'Missing patch {patch}')
            cc(synth,i,10,pan)
        samples = np.zeros_like(mix)
        pos = 0
        for time,p,pitch,v in sorted(events)+[(N,None,0,0)]:
            if p and p not in channels: continue
            time = min(time,N)
            if time>pos:
                addr = samples.ctypes.data+pos*8
                if write(synth,time-pos,addr,0,2,addr,1,2) != 0:
                    raise RuntimeError('Orchestral render failed')
                pos = time
            if p:
                if v: play(synth,channels[p],pitch,v)
                else: stop(synth,channels[p],pitch)
        rms = np.sqrt(np.mean(samples.reshape(90,-1)**2,axis=1))
        mix += samples*(level/np.percentile(rms,95))
        bind('fluid_synth_all_sounds_off',ptr,integer)(synth,-1)
    bind('delete_fluid_synth',ptr,result=None)(synth)
    bind('delete_fluid_settings',ptr,result=None)(st)
    return mix


# A wooden slit drum, stretched hides and seed pods, modelled separately
# from the orchestral samples. Slight pitch bend on each skin at impact.
pi = math.pi
def band(data, low, high):
    return signal.sosfilt(signal.butter(2,[low,high],fs=SR,btype='bandpass',output='sos'),data,axis=0)

def timebase(length):
    return np.arange(int(SR*length))/SR

def noise(t, low, high):
    out = band(rng.normal(size=t.size),low,high)
    return out/(out.std()+1e-9)

def percussion():
    out = np.zeros((N,2),np.float32)
    def add(seconds, mono, pan, vol):
        i = int(seconds*SR)
        end = min(i+len(mono),N)
        out[i:end] += mono[:end-i,None] * (np.sqrt([1-pan,1+pan])*vol)
    def knock(sec, freq, pan, amp):
        t = timebase(.53)
        wood = sum(w*np.exp(-t/tau)*np.sin(2*pi*freq*r*t)
                   for r,w,tau in [(1,.87,.055),(1.62,.48,.084),(3.92,.33,.033),(6.04,.24,.029)])
        wood += .48*noise(t,520,4800)*np.exp(-t*155)
        add(sec,wood*(1-np.exp(-t*2800)),pan,amp)
    for stamp, amp in [(.34,.235),(5.33,.133),(22.8,.135),(60.34,.129),(85.31,.192)]:
        for offset,freq,pan in [(0,294,-.24),(.3125,440,.23),(.78125,587,.03)]:
            knock(stamp+offset,freq,pan,amp)
            knock(stamp+offset+.267,freq*.996,-pan,.21*amp)
    def drum(beat, freq, vol, pan):
        t = timebase(1.24 if freq<100 else .54)
        phase = 2*pi*freq*(t+.016*(1-np.exp(-t*34)))
        tone = np.sin(phase)+.38*np.sin(1.53*phase+.13)+.21*np.sin(2.24*phase)
        tone *= np.exp(-(4+freq*.036)*t)
        tone += .39*noise(t,124,2500)*np.exp(-t*49)
        tone += .085*noise(t,56,217)*np.exp(-t*6.7)
        add(beat*BEAT+rng.uniform(-.006,.006),tone*(1-np.exp(-t*970)),pan,vol)
    for bar in range(3,35):
        b = bar*4
        amp = levels(bar)/90
        if 24<=bar<28 or bar==3:
            drum(b,69,.125,0)
            continue
        peak = 16<=bar<24 or bar>=30
        for offset, strength in [(0,1),(1.5,.63),(2.5,.86),(3.5,.43)]:
            if not peak and (offset==3.5 or bar<10 and offset==1.5): continue
            drum(b+offset,55 if offset==0 else 73.4,strength*amp*.315,.06)
        for j,(offset,freq) in enumerate([(.75,147),(1,121),(1.75,186),(2.25,147),(3,121),(3.75,179)]):
            if not peak and j not in (1,4,5): continue
            drum(b+offset,freq,(.12 if j in (1,4) else .065)*amp,.48*(-1)**j)
        for j in range(16):
            if bar<10 and j%2: continue
            t = timebase(.092)
            seed = noise(t,5600,12100)*np.sin(pi*t/.092)**2
            add((b+.25*j)*BEAT+rng.uniform(-.009,.009),seed,.55*(-1)**(j//2),amp*(.016 if j%4==2 else .0064))
        if bar in (9,15,23,29,33):
            for j in range(6):
                drum(b+2.5+.25*j,104+j*9,.047+j*.017,.15*j-.4)
    for bar in (4,10,16,20,24,30,34):
        t = timebase(2.36)
        wash = noise(t,2600,12400)*np.exp(-2.1*t)*(1-np.exp(-t*77))
        add(bar*2.5, wash, .27, .044)
        add(bar*2.5-2.36,wash[::-1],-.29,.028)
    return out

def atmosphere():
    stereo = np.zeros((N,2),np.float32)
    for j in range(2):
        t = timebase(8.7)
        wind = noise(t,32,104)*(.59+.41*np.sin(2.72*t+j*.27))*np.sin(t*pi/8.7)**2
        stereo[:t.size,j] += .034*wind
    # The same CC0 rainforest recording credited in the game.
    raw = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(ASSETS/'amazon.mp3'),
                                   '-ar',str(SR),'-ac','2','-f','f32le','-'])
    birds = np.frombuffer(raw,dtype='<f4').reshape(-1,2)
    for start,offset,sec in [(0,11,15),(59,30,12),(84,19,6)]:
        part = birds[offset*SR:(offset+sec)*SR]
        t = timebase(sec)
        fade = np.minimum(1,t*3)*np.minimum(1,(sec-t)*.42)
        stereo[start*SR:(start+sec)*SR] += part*fade[:,None]*.022/max(.001,part.std())
    return stereo

def hall(mix):
    t = timebase(2.9)
    result = np.zeros_like(mix)
    for i in range(2):
        ir = noise(t,110,6500)*np.exp(-t*2.81)*(1-np.exp(-t*29))
        ir[:int(.047*SR)] = 0
        ir *= .256/np.linalg.norm(ir)
        for onset,weight in [(.023,.19),(.053,.15),(.092,.087),(.138,.066)]:
            ir[int(SR*(onset+.004*i))] += weight
        send = .67*mix[:,i]+.33*mix[:,1-i]
        result[:,i] = signal.oaconvolve(send,ir.astype(np.float32))[:N]
    return result

def render():
    score = orchestra()
    drums = percussion()
    mix = score+drums+hall(score+.38*drums)+atmosphere()
    mix = band(mix,29,17400)
    # Gentle stereo-linked compression; leave transients on the wood hits.
    power = np.mean(mix**2,axis=1)
    rms = np.sqrt(np.clip(ndimage.uniform_filter1d(power,SR//4),0,None))
    mix *= (1+(rms/.104)**2)[:,None]**(-.28)
    mix *= np.interp(timebase(90),[0,.2,9,25,41,58,60,72,77,87,89.93,90],
                     [0,1.3,1.14,1.04,1,1,1.16,1.1,1,1,.006,0])[:,None]
    mastered = .883*np.tanh(mix*1.94)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','-',
                    '-metadata','title=세 번의 노크 (Three Knocks)','-metadata','album=Heart of the Jungle',
                    '-c:a','libmp3lame','-b:a','160k',str(ASSETS/'opening.mp3')],
                   input=mastered.astype('<f4').tobytes(),check=True)

if __name__ == '__main__':
    render()
