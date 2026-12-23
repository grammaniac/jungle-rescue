#!/usr/bin/env python3
"""Second evaluation, V18-04 and V18-10. The candidate's own tests/photo.mjs measures
the badge of a first rescue and the instant photo on ten screens. This writes a copy
that runs the same two measurements on twenty other shapes and reports every failure
instead of stopping at the first.

Usage: python3 04-badge-wide.py CANDIDATE_FOLDER OUT.mjs
       node OUT.mjs [folder for pictures] [one screen]
"""
import os, sys

candidate, out = os.path.abspath(sys.argv[1]), sys.argv[2]
s = open(os.path.join(candidate, 'tests', 'photo.mjs')).read()

def swap(old, new):
    global s
    assert old in s, old
    s = s.replace(old, new)

swap("import {launch,probe,serve,tools,watch} from './support/browser.mjs'",
     "const {launch,probe,serve,tools,watch}=await import(%r)" % os.path.join(candidate, 'tests', 'support', 'browser.mjs'))
swap(s[s.index("const screens={"):s.index("const everyone=")], '''const screens={fold:[280,653],foldOpen:[344,882],tall:[360,800],big:[412,915],max:[430,932],square:[390,360],lowOld:[320,500],low:[360,500],lowBig:[414,500],
  wideLow:[480,360],wide:[640,360],wider:[720,360],widest:[800,360],bigWide:[915,412],maxWide:[932,430],tabletWide:[1024,768],netbook:[1024,600],
  pcSmall:[1024,640],pcBig:[1920,1080],pcTall:[900,1000]}
''')
swap("const [width,height]=screens[name],touch=name!=='pc'", "const [width,height]=screens[name],touch=!name.startsWith('pc')")
swap(s[s.index("const jobs=["):s.index("let about")], '''const failed=[]
const guard=(f,what,name)=>async browser=>{try{await f(browser,name)}catch(e){failed.push(what+' '+name+' '+screens[name].join('×')+': '+e.message.split('\\n').slice(0,60).join(' ').replace(/\\s+/g,' ').slice(0,1500))}}
const jobs=names.flatMap(name=>[guard(badge,'badge',name),guard(chapter,'chapter',name)])
''')
s = s[:s.index("console.log('PASS: five saves")] + "console.log(failed.length+' of '+names.length*2+' visits failed');for(const f of failed)console.log('FAIL '+f)\n"
open(out, 'w').write(s)
