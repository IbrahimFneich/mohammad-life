# Builds index.html from index.src.html: each <!--@scene:NAME--> marker is replaced by scenes/NAME.html.
import pathlib, re, shutil, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
# The version and its release notes must be in step: scenes/notes.js checks itself under Node. No build otherwise.
if not shutil.which('node'): print('node not found: scenes/notes.js was not checked')
elif subprocess.run(['node', str(root / 'scenes' / 'notes.js')]).returncode: sys.exit('not built: fix scenes/notes.js')
src = (root / 'index.src.html').read_text()
def sub(m):
    f = root / 'scenes' / f'{m.group(1)}.html'
    return f.read_text() if f.exists() else f'<!-- missing scene {m.group(1)} -->'
(root / 'index.html').write_text(re.sub(r'<!--@scene:([a-z]+)-->', sub, src))
print('built index.html')
