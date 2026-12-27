import re, shutil, html, subprocess, zipfile, uuid
from pathlib import Path as P
from lxml import etree as ET

# The illustrated edition has 15 sections. The insert anchors are in extras below.
import tempfile, sys

here = P(__file__).resolve().parent
D = here.parents[1] / "public/liminal"
final = P(sys.argv[1]) if len(sys.argv) > 1 else here.parent / "output"
final.mkdir(exist_ok=True, parents=True)
scratch = tempfile.TemporaryDirectory()
out = P(scratch.name)
shutil.copytree(here / "layout", out, dirs_exist_ok=True)
bk = out / "Book"
(bk / "art").mkdir()

md = (D / "last-orders.md").read_text()
(final / "Liminal-After-Rain.md").write_text(md)
parts = re.split("^# ", md, flags=re.M)[2:]


def fmt(s):
    return re.sub(r"\*([^\*]+)\*", r"<em>\1</em>", html.escape(s, quote=False))


def opener(title):
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en"><head><title>Loophole</title><link rel="stylesheet" type="text/css" href="type.css"/></head>'.replace(
            "<title>Loophole</title>", f"<title>{fmt(title)}</title>"
        )
        + '<body epub:type="bodymatter"><section epub:type="chapter">'
    )


toc = []
nwords = []
# Describe the actual portrait plates, without revealing the meaning of a clue.
alt = {
    "tide": "A yellow receiver dangles above the water in a flooded bedroom.",
    "kitchen": "A burgundy cat purse sits beside an egg, two pieces of toast and a mug.",
    "wall-then": "A girl in an orange dress looks back as she runs past a white fence.",
    "beach-then": "A striped parasol beside the lifeguard tower on a sunny afternoon.",
    "room": "The hands of a wall clock point down over the desk and the unmade bed.",
    "lane": "A dark van waits in a rain-slick alley under a pink awning.",
    "basement": "A monitor glows beside a large red switch in the dark.",
    "park-then": "Two swings and a red bicycle in summer sunshine.",
    "park": "One swing hangs beside two empty chains in the rain.",
    "shop-then": "A camera and a steaming bowl share the counter by the window.",
    "shop": "An upturned glass, pickled ginger and a strip of paper on the counter.",
    "lamp": "A white lighthouse above the dark water and a small boat.",
    "end": "Two diners, an empty stool between them, face the moonlit sea.",
    "road-then": "A tennis ball rests in the roof gutter above the broken pavement.",
    "wall": "Candlelight falls on photographs and a handwritten list.",
    "cafe": "An open laptop and two crêpes on a table outside the café.",
    "lane-then": "A bicycle wheel leans against a door with a white handprint.",
    "kitchen-then": "Two glasses with striped straws beside a child's drawing of a cat.",
    "beach": "A fallen parasol and the stumps of four wooden posts on the beach.",
    "road": "Footprints on a wet pavement beside a white picket fence.",
    "basement-then": "A sheet of paper above the red switch and the old computer.",
    "room-then": "Summer light spills across a desk and an unmade bed.",
    "bank": "Riverside houses seen from a flight of steps.",
    "barber": "A red barber chair faces a mirror full of sand dunes.",
    "station": "A luggage trolley at green ticket gates under a blank clock.",
    "hotel": "Two beds, a yellow telephone and an open window overlooking the sea.",
    "canal": "A tiny delivery cart waits under the railway by the canal.",
    "central": "The twin towers across the water at sunset.",
    "flat": "A curtain billows over a bed beside the elevated tracks.",
    "suite": "Two silver covers on a table above the lights of Tokyo.",
    "porch": "A paper grocery bag under a porch light.",
    "office": "A pool of sunlight in the empty ticket office.",
    "studio": "A bicycle, a desk and a lamp by the open door.",
    "cottage": "A red bicycle and a pink slide by the yellow house.",
    "school": "Milk cartons on a windowsill facing the schoolyard.",
    "white": "A white door stands in shallow water beneath summer clouds.",
    "halt": "A bench and a closed ticket window at dusk.",
    "detail-breakfast": "A fried egg with two slices of toast and a steaming mug by the sink.",
    "detail-cooker": "A rice cooker, tinned peaches and a pencil drawing of a spring and lever.",
    "detail-pan": "Two eggs in a frying pan. One yolk has broken.",
    "detail-king": "An open book shows an egg in an eggcup opposite a crown.",
    "detail-noodles": "An egg yolk in a bowl of thin noodles, chopsticks laid across a rest.",
    "detail-tray": "Two soft-boiled eggs and half a grapefruit on a tray between the beds.",
}
# Resolve the same ~ directives as the game and web reader. Long paragraphs may
# share a still. Show that still once at the start of the continuous passage.
script = here.parents[1] / "scripts/volume.lim"
details = {}
pending = None
for row in (line.strip() for line in script.read_text().splitlines()):
    if not row:
        continue
    if row.startswith("~"):
        assert pending is None
        pending = "detail-" + row[1:]
        assert pending in alt, f"Describe the new illustration {pending}"
    elif pending:
        assert row[0] not in "#@^", f"Missing text for {pending}"
        copy = re.sub(r"^[ryhskfabew][012]\|", "", row)
        assert copy not in details, "Duplicated paragraph key"
        details[copy] = pending
        pending = None
assert pending is None

extras = {
    1: [
        ("Outside, the sky was the colour", "road"),
        ("At Kare Park the tracks gave out.", "park"),
        ("He reached up and his fingers", "wall"),
    ],
    2: [("The girl let go and ran.", "road-then")],
    3: [("A girl was waving", "cafe"), ("Above the horizon", "beach")],
    5: [("In the mornings West Nine", "lane-then")],
    6: [("In the first, four students", "basement-then")],
    8: [("There had been a tree", "room-then")],
    14: [("Early on Sunday morning", "kitchen-then")],
}
# Parse the literal data at the start of guide.js without evaluating game code.
import ast

data = (
    (D / "guide.js")
    .read_text()
    .split("const lexicon = ", 1)[1]
    .split("const entries = ", 1)[0]
    .strip()
)
lex = ast.literal_eval(data)
assert len(parts) == 15, (
    "Update the spine and insert anchors when changing the number of chapters"
)
lookup = {
    match.lower(): k for k, _, _, _, words, *_ in lex for match in words.split("|")
}
term = re.compile(
    r"(?<!\w)(?:"
    + "|".join(
        re.escape(k).replace("’", "['’]") for k in sorted(lookup, key=len, reverse=True)
    )
    + r")(?!\w)",
    re.I,
)
seen = {}


def novel_fmt(s, num):
    def note(m):
        k = lookup[m.group().lower().replace("'", "’")]
        if k in seen or (k in ("ymum", "ydad") and "y" not in seen):
            return m.group()
        seen[k] = num
        return f'<a class="mention" id="back-{k}" epub:type="noteref" href="players.xhtml#term-{k}">{m.group()}</a>'

    return term.sub(note, fmt(s))


# Encode already assembled game art for standard EPUB reading systems.
# The small transparent portraits in footnotes need no full-size sprite copies.
def encode(source, target):
    args = ["convert", str(source)]
    if target.suffix == ".png":
        args.extend(["-resize", "256x288>"])
    else:
        quality = "89" if target.stem == "jacket" else "79"
        args.extend(["-quality", quality, "-sampling-factor", "4:2:0"])
    subprocess.run([*args, "-strip", str(target)], check=True)


extras[2].insert(0, ("There were little islands of shade", "school"))
extras[4] = [
    ("The fourth trip took most", "halt"),
    ("On the bank opposite", "bank"),
    ("A fan stood on a stool", "barber"),
    ("There was a train running on the roof", "station"),
]
extras[5].extend(
    [("Three streets to the east", "central"), ("That one’s going home", "canal")]
)
extras[8].append(("The boy who owned the internet lived", "cottage"))
extras[9] = [("The man lived in a flat", "flat")]
extras[10] = [("There was an excellent chance that somewhere", "hotel")]
extras[11] = [("At ten that evening", "suite")]
extras[13] = [("There was a porch light above a door", "porch")]
extras[14][0:0] = [
    ("They got the room on condition", "office"),
    ("The first customer Ryohashi", "studio"),
]
extras[0] = [("The door came into focus", "white")]


artKeys = set()
illustrated = set()
matched = set()


def plate(key, late=False):
    artKeys.add(key)
    name = "insert" if late else "plate"
    return f'<img class="{name}" alt="{fmt(alt[key])}" src="art/{key}.jpg"/>'


for n, part in enumerate(parts):
    head, *paras = part.strip().split("\n\n")
    num, title, key = head.split(" | ")
    assert num == f"{n:02d}" and len(paras) > 12
    nwords.append(sum(len(i.split()) for i in paras if i != "* * *"))
    label = ("Chapter " + num) if n else "Prologue"
    if n == 3:
        key = "cafe"
        extras[n][0] = ("Then the door swung in", "beach-then")
    if n == 8:
        extras[n][0] = ("The neighbourhood below", "room-then")
    titlepage = (
        opener(title)
        + f'<div class="opener"><p class="label">{label}</p><h1>{fmt(title)}</h1>'
        + plate(key)
        + "</div>"
    )
    first = True
    for para in paras:
        detail = details.get(para)
        if detail and detail != previous:
            titlepage += plate(detail, True)
            first = True
        if detail:
            illustrated.add(para)
        previous = detail
        if para == "* * *":
            titlepage += '<p class="ornament" role="separator">✧</p>'
            first = True
            continue
        for match, ill in extras.get(n, []):
            if match in para:
                assert detail is None and (n, match) not in matched
                matched.add((n, match))
                titlepage += plate(ill, True)
                first = True
        titlepage += (
            ('<p class="first">' if first else "<p>") + novel_fmt(para, num) + "</p>\n"
        )
        first = False
    titlepage += "</section></body></html>"
    (bk / f"c{num}.xhtml").write_text(titlepage)
    toc.append((f"c{num}.xhtml", (num if n else "Prologue") + "　" + title))
assert illustrated == set(details), (
    "Recompile the manuscript before assembling the EPUB"
)
expected = {(n, match) for n, entries in extras.items() for match, _ in entries}
assert expected == matched, f"Update illustration anchors {expected - matched}"
toc += [("players.xhtml", "Field guide"), ("edition.xhtml", "About this edition")]
print("chapter lengths", nwords, "total", sum(nwords), "plates", len(artKeys))
nav = (bk / "contents.xhtml").read_text()
(bk / "contents.xhtml").write_text(
    nav[: nav.index("<ol>") + 4]
    + "".join(f'<li><a href="{file}">{fmt(t)}</a></li>' for file, t in toc)
    + nav[nav.index("</ol>") :]
)
oid = "bcf9294a-f251-58eb-b684-20559f71f77e"
id = str(uuid.uuid5(uuid.NAMESPACE_URL, md + "\nPortrait edition 3.2"))
ncx = (bk / "toc.ncx").read_text().replace(oid, id)
(bk / "toc.ncx").write_text(
    ncx[: ncx.index("<navMap>") + 8]
    + "".join(
        f'<navPoint id="np{i}" playOrder="{i}"><navLabel><text>{fmt(t)}</text></navLabel><content src="{file}"/></navPoint>'
        for i, (file, t) in enumerate(toc, 1)
    )
    + "</navMap></ncx>"
)
opf = (
    (bk / "volume.opf")
    .read_text()
    .replace(oid, id)
    .replace(
        "Liminal · Last Orders</dc:title>", "Liminal · Last Orders, Volume I</dc:title>"
    )
)
for key in sorted(artKeys):
    f = bk / "art" / f"{key}.jpg"
    source = key if key.startswith("detail-") else "p-" + key
    encode(D / "art" / f"{source}.webp", f)
    if f"art/{key}.jpg" not in opf:
        opf = opf.replace(
            "</manifest>",
            f'<item id="image-{key}" href="art/{key}.jpg" media-type="image/jpeg"/></manifest>',
        )
cast_ids = ["r", "y", "h", "s", "f", "k", "w", "a", "b", "e"]


def ref(s):
    return html.escape(s, quote=False)


baseHeader = '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE html>\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="en" lang="en"><head><title>Field guide</title><link rel="stylesheet" type="text/css" href="type.css"/></head><body epub:type="backmatter" class="">'
gloss = (
    baseHeader
    + '<h1>Field guide</h1><p class="first">These notes follow the first appearance of each entry. Follow the small chapter link to return to the passage.</p>'
)
mdguide = "# Liminal · Field guide\n\nThis is the full index for the author. Reader entries are discovered individually.\n\n"
bykey = {x[0]: x for x in lex}
for k in seen:
    _, name, kind, photo, _, body, links = bykey[k]
    num = seen[k]
    face = ""
    if k in cast_ids:
        if k in ["r", "h", "k", "w", "y", "s", "f"]:
            fname = "art/" + k + "0.png"
            encode(D / "art" / (photo + ".webp"), bk / fname)
        else:
            fname = "art/" + photo + ".jpg"
        face = f'<img alt="" src="{fname}"/>'
    tag = "Prologue" if num == "00" else "Chapter " + num
    gloss += f'<aside epub:type="footnote" class="cast" id="term-{k}">{face}<h2>{ref(name)}</h2><p class="first">{ref(body)}</p><p class="label"><a href="c{num}.xhtml#back-{k}">{tag}　↑</a></p></aside>'
    mdguide += (
        f"## {name}\n\n{kind} · {tag}\n\n{body}\n\nRelated entries include "
        + ", ".join(bykey[n][1] for n in links.split())
        + ".\n\n"
    )
gloss += "</body></html>"
(bk / "players.xhtml").write_text(gloss)
(final / "Field-Guide.md").write_text(mdguide)
print("Linked notes", len(seen), "of", len(lex), "unseen", list(set(bykey) - set(seen)))
for path in re.findall('href="(art/[^"]+)"', opf):
    if not (bk / path).exists():
        f = bk / path
        if f.stem == "jacket":
            encode(here / "jacket.jpg", f)
        else:
            encode(D / "art" / (f.stem + ".webp"), f)
(bk / "volume.opf").write_text(opf)
for f in bk.glob("*.xhtml"):
    root = ET.parse(str(f))
    for link in root.xpath("//@src | //@href"):
        if not link.startswith("https:"):
            assert (bk / link.split("#")[0]).is_file(), link
with zipfile.ZipFile(
    final / "Liminal-Last-Orders.epub", "w", zipfile.ZIP_DEFLATED
) as z:
    # Stable member dates keep repeated builds byte-identical on the same toolchain.
    def write_member(name, data, method=zipfile.ZIP_DEFLATED):
        entry = zipfile.ZipInfo(str(name), (2026, 12, 27, 0, 0, 0))
        z.writestr(entry, data, compress_type=method)

    write_member("mimetype", b"application/epub+zip", zipfile.ZIP_STORED)
    for path in sorted(out.rglob("*")):
        if path.is_file() and path.name != "mimetype":
            write_member(path.relative_to(out).as_posix(), path.read_bytes())
