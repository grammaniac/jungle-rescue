"""Package the browser game into a portable HTML file with no external dependencies."""
import base64
import json
import re
from functools import lru_cache
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
IMPORT = re.compile(r"from '\./([\w.-]+\.js)\?v=([\d.]+)'")


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def data_url(data, mime):
    return "data:" + mime + ";base64," + base64.b64encode(data).decode("ascii")


def asset(path, mime):
    return data_url((ROOT / path).read_bytes(), mime)


def build():
    html = read("index.html")
    version = re.search(r'<span id="release">V ([\d.]+)</span>', html)[1]
    html = re.sub('<meta property="og:image"[^>]*>', '', html)
    html = html.replace("title.ttf", asset("title.ttf", "font/ttf"))
    html = html.replace("cover.webp", asset("cover.webp", "image/webp"))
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
    game = "globalThis.JungleAtlas=" + json.dumps(textures) + ";\n" + bundle(game)
    entry = f' src="game.js?v={version}">'
    if html.count(entry) != 1 or "</script" in game.lower():
        raise ValueError("Cannot embed the entry module")
    html = html.replace(entry, ">" + game)
    credits = "".join(map(read, ("CREDITS.md", "OFL.txt", "THREE-LICENSE.txt")))
    html += "\n<!--\n" + credits + "\n-->"
    output = ROOT / "dist" / f"Jungle-V{version}.html"
    output.parent.mkdir(exist_ok=True)
    output.write_bytes(html.encode("utf-8"))
    return output


if __name__ == "__main__":
    print(build())
