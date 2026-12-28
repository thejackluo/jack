"""Split two validated EPUBs at their shared illustration prefix for distribution."""
from hashlib import sha256
from pathlib import Path
import json
import sys
from zipfile import ZipFile

folder = Path(__file__).parent / 'epub'
folder.mkdir(exist_ok=True)
sizes = 5 * 1024 * 1024
a, b = map(Path, sys.argv[1:])
for src in (a, b):
    with ZipFile(src) as z:
        assert z.testzip() is None and z.read('mimetype') == b'application/epub+zip'
        assert z.namelist()[0] == 'mimetype' and z.getinfo('mimetype').compress_type == 0

def parts(name, payload):
    names = []
    for i, start in enumerate(range(0, len(payload), sizes)):
        path = folder / f'{name}-{i:02}.part'
        path.write_bytes(payload[start:start + sizes])
        names.append(path.name)
    return names

quiet, sound = a.read_bytes(), b.read_bytes()
shared = 0
while shared + sizes <= min(len(quiet),len(sound)) and quiet[shared:shared+sizes] == sound[shared:shared+sizes]:
    shared += sizes
prefix = parts('plates', quiet[:shared])
books = {}
for key, blob, title in [('illustrated',quiet,'Limbinal.epub'),('sound',sound,'Limbinal-Sound.epub')]:
    books[title] = dict(bytes=len(blob), sha256=sha256(blob).hexdigest(), parts=prefix + parts(key, blob[shared:]))
(folder/'books.json').write_text(json.dumps(books, indent=2)+'\n')
for p in folder.glob('*.part'):
    if not any(p.name in b['parts'] for b in books.values()):
        p.unlink()
