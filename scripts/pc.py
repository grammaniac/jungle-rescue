"""Run with Python 3 and Go 1.24+ on the build machine. No external modules."""
from offline import build
import os, shutil, subprocess, tempfile, zipfile
from pathlib import Path
src=Path(__file__).resolve().parents[1]
build()
out=Path.cwd()/'Jungle-Windows-x64.zip'
with tempfile.TemporaryDirectory() as tmp:
    work=Path(tmp)
    for path in (src/'desktop').glob('*.go'):shutil.copy(path,work)
    web=work/'web'
    shutil.copytree(src/'assets',web/'assets')
    for name in ['index.html','cover.webp','friends.webp','title.ttf','THREE-LICENSE.txt','OFL.txt','CREDITS.md']:
        shutil.copy(src/name,web)
    for path in src.glob('*.js'):shutil.copy(path,web)
    (web/'arcade'/'beat').mkdir(parents=True)
    for file in ['beat.html', 'zone.html', 'beat/pose.js']:
        shutil.copy(src/'arcade'/file,web/'arcade'/file)
    index=web/'index.html'
    page=index.read_text(encoding='utf8')
    tag='<script type=module src="game.js?'
    assert tag in page
    index.write_text(page.replace(tag,'<script src="pc.js"></script>\n'+tag),encoding='utf8')
    shutil.copy(src/'desktop/pc.js',web)
    env=dict(os.environ,GO111MODULE='off',CGO_ENABLED='0')
    subprocess.run(['go','test','-v'],cwd=tmp,env=env,check=True)
    exe='Jungle.exe'
    subprocess.run(['go','build','-trimpath','-ldflags=-s -w','-o',exe,'.'],cwd=tmp,
                   env=dict(env,GOOS='windows',GOARCH='amd64'),check=True)
    with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
        z.write(work/exe,exe)
        for f in ['CREDITS.md','OFL.txt','THREE-LICENSE.txt']:z.write(src/f,f)
        z.write(src/'desktop/README.txt','README.txt')
        z.write(Path(subprocess.check_output(['go','env','GOROOT'],text=True).strip())/'LICENSE','GO-LICENSE.txt')
print(out)
