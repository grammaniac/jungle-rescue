"""Package the browser game into a portable HTML file with no external dependencies.

python3 scripts/offline.py              the present cover
python3 scripts/offline.py --cover b    the second candidate, in a file of its own
"""
import argparse
import base64
import json
import re
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
IMPORT = re.compile(r"from '\./([\w./-]+\.js)\?v=([\d.]+)'")
COVERS = {"a": ("cover.webp",), "b": ("cover-b.webp", "cover-b-tall.webp")}


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def data_url(data, mime):
    return "data:" + mime + ";base64," + base64.b64encode(data).decode("ascii")


def asset(path, mime):
    return data_url((ROOT / path).read_bytes(), mime)



def build_arcade(module_url, textures):
    """Make self-contained iframe documents for the web, PC and offline HTML."""
    game = read('game.js')

    def part(start, stop):
        i = game.index(start)
        return game[i:game.index(stop, i+1)]

    common = part('let forest,software=', 'const leafGeom=') + part('function giftLeaf(', '// Three optional')
    common += part('function groundShadow(', 'function cageBuild(')
    common += """
const $=id=>document.getElementById(id),{sin,cos,PI,sqrt,abs,min,max,random}=Math
const clamp=(x,l,h)=>max(l,min(x,h)),ease=v=>{let x=clamp(v,0,1);return x*x*(3-2*x)}
let mode='concert',t=0,st=0,fauna=[],fieldTime=0,stars=[],L=0
window.JUNGLE=/*JUNGLE_CONFIG*/null
window.leaveGame=()=>parent.postMessage({channel:'jungle17',kind:'leave'},'*')
window.reportBest=(score,key='beat')=>parent.postMessage({channel:'jungle17',kind:'score',key,score},'*')
"""
    result = {}
    for name, files in [('beat', ['pose', 'music', 'scene', 'play']),
                        ('zone', ['course', 'panther', 'runner', 'music', 'stage', 'control'])]:
        folder = 'arcade/' + name + '/'
        imports = [('* as T', 'three'), ('{makeHead}', 'portrait'), ('{createExplorer}', 'explorer')]
        rig = common
        if name == 'beat':
            imports.append(('{createForest}', 'forest'))
            rig += part('function explorer(){', 'function human(')
            rig += part('const sizes=[', '// A short synthesized call')
            rig += '\nglobalThis.JungleAtlas=' + json.dumps({'jungle-lite.webp': textures['jungle-lite.webp']}) + ';\n'
            rig += "JungleAtlas['jungle-4k.webp']=JungleAtlas['jungle-lite.webp'];\n"
            rig += "globalThis.wolfHowl='" + asset('assets/wolf-denali.mp3', 'audio/mpeg') + "';\n"
        else:
            rig += part('function explorer(){', '// The rescue partner')
        code = ''.join("import " + key + " from '" + module_url(module + '.js') + "'\n"
                       for key, module in imports)
        code += rig + '\n' + '\n'.join(read(folder + filename + '.js') for filename in files)
        html = read(folder + 'index.html').replace('DISPLAYFONT', asset(folder + 'display.ttf', 'font/ttf'))
        if html.count('/*SCRIPT*/') != 1 or '</script' in code.lower():
            raise ValueError("Invalid arcade template for " + name)
        page = html.replace('/*SCRIPT*/', code).encode()
        (ROOT / 'arcade' / (name + '.html')).write_bytes(page)
        result[name] = base64.b64encode(page).decode('ascii')
    return result


def one_cover(html, cover):
    """The page can show either cover. A single file carries only the chosen one."""
    html, preload = re.subn(r'<link rel="preload"[^>]*>\n', "", html)
    html, choice = re.subn(r"<script>if\([^\n]*dataset\.cover='b'</script>", "", html)
    if (preload, choice) != (1, 1):
        raise ValueError("The page chooses its cover in another way now")
    if cover == "b":
        html = html.replace("<html ", '<html data-cover="b" ', 1)
    for key, names in COVERS.items():
        for name in names:
            if key != cover:
                html = re.sub(r"url\(" + re.escape(name) + r"[^)]*\)", "none", html)
    return html


def build(cover="a"):
    html = one_cover(read("index.html"), cover)
    version = re.search(r'<span id="release">V ([\d.]+)</span>', html)[1]
    html = re.sub('<meta property="og:image"[^>]*>', '', html)
    for name, mime in (("title.ttf", "font/ttf"), ("friends.webp", "image/webp"),
                       *((name, "image/webp") for name in COVERS[cover])):
        embedded = asset(name, mime)
        html, count = re.subn(r"\b" + re.escape(name) + r"(\?v=[\d.]+)?", lambda _: embedded, html)
        if not count:
            raise ValueError("The page no longer uses " + name)
    textures = {key: asset("assets/" + key, "image/webp")
                for key in ("jungle-4k.webp", "jungle-lite.webp")}

    def imported(match):
        filename, revision = match.groups()
        if revision != version:
            raise ValueError(f"Stale version for {filename}")
        return "from '" + module_url(filename) + "'"

    @lru_cache(maxsize=None)
    def module_url(filename):
        source = read(filename)
        if filename == "optics.js":
            for key in textures:
                source = source.replace(f"'assets/{key}'", f"globalThis.JungleAtlas['{key}']")
        return data_url(bundle(source).encode(), "text/javascript")

    def bundle(source):
        source = IMPORT.sub(imported, source)
        if "from './" in source or "'assets/" in source:
            raise ValueError("Unresolved module or asset in offline build")
        return source

    game = read("game.js")
    for path in ("assets/amazon.mp3", "assets/opening.mp3", "assets/wolf-denali.mp3"):
        game = game.replace(path, asset(path, "audio/mpeg"))
    pages = build_arcade(module_url, textures)
    game = "globalThis.JungleArcade=" + json.dumps(pages) + ";\n" + game
    game = "globalThis.JungleAtlas=" + json.dumps(textures) + ";\n" + bundle(game)
    entry = f' src="game.js?v={version}">'
    if html.count(entry) != 1 or "</script" in game.lower():
        raise ValueError("Cannot embed the entry module")
    html = html.replace(entry, ">" + game)
    credits = "".join(map(read, ("CREDITS.md", "OFL.txt", "THREE-LICENSE.txt")))
    html += "\n<!--\n" + credits + "\n-->"
    output = ROOT / "dist" / f"Jungle-V{version}{'' if cover == 'a' else '-cover-' + cover}.html"
    output.parent.mkdir(exist_ok=True)
    output.write_bytes(html.encode("utf-8"))
    return output


if __name__ == "__main__":
    options = argparse.ArgumentParser()
    options.add_argument("--cover", choices=sorted(COVERS), default="a")
    print(build(options.parse_args().cover))
