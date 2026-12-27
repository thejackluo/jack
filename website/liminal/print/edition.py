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
alt = {
    "tide": "A dim room slowly fills with water.",
    "kitchen": "A little burgundy cat purse in the cool light of the kitchen.",
    "wall-then": "A laughing girl looks over her shoulder as she runs down a sunlit street.",
    "beach-then": "The coast in golden afternoon light.",
    "room": "The bedroom looks out onto a deserted street.",
    "lane": "A dark car in the rain on West Nine.",
    "basement": "The old prep room below Gyudon no Sato.",
    "park-then": "The playground in summer.",
    "shop-then": "The restaurant as it was during the trials.",
    "shop": "The restaurant after dark.",
    "lamp": "A lighthouse on the edge of a black sea.",
    "end": "A boy and his companion looking out across the water.",
    "road-then": "The school road splits down the middle.",
    "wall": "Candlelight among the photographs.",
    "cafe": "A purple laptop between two crêpes.",
    "lane-then": "The morning shift in West Nine.",
    "kitchen-then": "Summer light falls over breakfast for two.",
    "beach": "The sea beneath a broken sky.",
    "road": "A wet pavement winding past the houses.",
    "basement-then": "The old student laboratory in use.",
    "room-then": "Sunlight returns to the room.",
}
extras = {
    1: [("He reached up and his fingers", "wall")],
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


base_opf = (bk / "volume.opf").read_text()
for filename in re.findall('href="(art/[^"]+)"', base_opf):
    f = bk / filename
    if f.stem == "jacket":
        shutil.copyfile(here / "jacket.jpg", f)
        continue
    if f.suffix == ".png" or f.stem in ["cassette", "cook", "grip", "cover"]:
        subprocess.run(
            ["convert", str(D / "art" / (f.stem + ".webp")), "-quality", "90", str(f)],
            check=True,
        )
alt.update(
    {
        "bank": "Tall houses and a bridge along the river.",
        "barber": "A red chair and a mirror overlooking the desert.",
        "station": "Green gates and a trolley beneath a blank station clock.",
        "hotel": "Two beds and a single telephone.",
        "canal": "A service machine on the towpath.",
        "central": "The twin towers in the morning light.",
        "flat": "Curtains billowing over the tracks.",
        "suite": "City lights through hotel glass.",
        "porch": "A paper bag in the porch light.",
        "office": "The old ticket office in the morning.",
        "studio": "A marked-up card on the counter.",
        "cottage": "The yellow house above the slide.",
        "school": "Milk cartons outside the classrooms.",
        "white": "A white door stands in shallow water.",
        "halt": "The boarded-up railway station.",
        "end": "Two patrons, with an empty stool between them, face the sea.",
    }
)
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
extras[10] = [("The first week at the Day Hotel", "hotel")]
extras[11] = [("At ten that evening", "suite")]
extras[13] = [("There was a porch light above a door", "porch")]
extras[14][0:0] = [
    ("They got the room on condition", "office"),
    ("The first customer Ryohashi", "studio"),
]
extras[0] = [("The door came into focus", "white")]


artKeys = set()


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
        if para == "* * *":
            titlepage += '<p class="ornament" role="separator">✧</p>'
            first = True
            continue
        for match, ill in extras.get(n, []):
            if match in para:
                titlepage += plate(ill, True)
                first = True
        titlepage += (
            ('<p class="first">' if first else "<p>") + novel_fmt(para, num) + "</p>\n"
        )
        first = False
    titlepage += "</section></body></html>"
    (bk / f"c{num}.xhtml").write_text(titlepage)
    toc.append((f"c{num}.xhtml", (num if n else "Prologue") + "　" + title))
toc += [("players.xhtml", "Field guide"), ("edition.xhtml", "About this edition")]
print("chapter lengths", nwords, "total", sum(nwords), "plates", len(artKeys))
nav = (bk / "contents.xhtml").read_text()
(bk / "contents.xhtml").write_text(
    nav[: nav.index("<ol>") + 4]
    + "".join(f'<li><a href="{file}">{fmt(t)}</a></li>' for file, t in toc)
    + nav[nav.index("</ol>") :]
)
oid = "bcf9294a-f251-58eb-b684-20559f71f77e"
id = str(uuid.uuid5(uuid.NAMESPACE_URL, md))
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
    subprocess.run(
        ["convert", str(D / "art" / f"{key}.webp"), "-quality", "91", str(f)],
        check=True,
    )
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
            if k in ["y", "w"]:
                subprocess.run(
                    ["convert", str(D / "art" / (photo + ".webp")), str(bk / fname)],
                    check=True,
                )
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
        subprocess.run(
            [
                "convert",
                str(D / "art" / (P(path).stem + ".webp")),
                "-quality",
                "91",
                str(bk / path),
            ],
            check=True,
        )
(bk / "volume.opf").write_text(opf)
for f in bk.glob("*.xhtml"):
    root = ET.parse(str(f))
    for link in root.xpath("//@src | //@href"):
        if not link.startswith("https:"):
            assert (bk / link.split("#")[0]).is_file(), link
with zipfile.ZipFile(final / "Liminal-After-Rain.epub", "w", zipfile.ZIP_DEFLATED) as z:
    z.writestr("mimetype", b"application/epub+zip", compress_type=zipfile.ZIP_STORED)
    for path in sorted(out.rglob("*")):
        if path.is_file() and path.name != "mimetype":
            z.write(path, path.relative_to(out))
