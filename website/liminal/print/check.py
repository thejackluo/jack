"""Compare a reader download with the bundled novel and check mobile reflow."""

from pathlib import Path
import re
import sys
import zipfile
from lxml import etree as ET
import pymupdf

source = Path(__file__).resolve().parents[2] / "public/liminal"
epub = Path(sys.argv[1]) if len(sys.argv) > 1 else source / "Liminal-Last-Orders.epub"
chapters = re.split(r"^# ", (source / "last-orders.md").read_text(), flags=re.M)[2:]
assert len(chapters) == 15
with zipfile.ZipFile(epub) as z:
    assert z.namelist()[0] == "mimetype"
    assert z.read("mimetype") == b"application/epub+zip"
    assert z.getinfo("mimetype").compress_type == zipfile.ZIP_STORED
    assert z.testzip() is None
    n_images = 0
    details = []
    notes = set()
    ids = set()
    jumps = set()
    word_count = 0
    for i, section in enumerate(chapters):
        header, *paras = section.strip().split("\n\n")
        num, title, _ = header.split(" | ")
        assert int(num) == i
        doc = ET.fromstring(z.read(f"Book/c{num}.xhtml"))
        assert doc.findtext(".//{*}h1") == title
        expected = [p.replace("*", "") for p in paras if p != "* * *"]
        actual = [
            "".join(p.itertext())
            for p in doc.findall(".//{*}section/{*}p")
            if p.get("class") != "ornament"
        ]
        assert actual == expected, f"Check prose in chapter {num}"
        word_count += sum(len(p.split()) for p in actual)
        for image in doc.findall(".//{*}img"):
            src = image.get("src")
            assert "Book/" + src in z.namelist() and image.get("alt")
            n_images += 1
            if src.startswith("art/detail-"):
                details.append(Path(src).stem[7:])
        for mark in doc.findall(".//{*}a"):
            notes.add(mark.get("href"))
            jumps.add(f"c{num}.xhtml#" + mark.get("id"))
    guide = ET.fromstring(z.read("Book/players.xhtml"))
    for aside in guide.findall(".//{*}aside"):
        ids.add("players.xhtml#" + aside.get("id"))
    assert notes == ids and len(ids) == 87
    assert jumps == {node.get("href") for node in guide.findall(".//{*}a")}
    assert details == ["breakfast", "cooker", "pan", "king", "noodles", "tray"]
    print(
        f"{word_count} words match. {len(ids)} guide links and returns. {n_images} story illustrations."
    )

with pymupdf.open(epub) as book:
    assert book.is_reflowable and len(book.get_toc()) == 17
    for w, h in [
        (320, 568),
        (375, 667),
        (390, 760),
        (430, 874),
        (844, 390),
        (768, 1024),
    ]:
        book.layout(width=w, height=h, fontsize=17)
        count = 0
        for chapter in range(3, 3 + len(chapters)):
            for i in range(book.chapter_page_count(chapter)):
                page = book[chapter, i]
                for block in page.get_text("dict", clip=pymupdf.INFINITE_RECT())[
                    "blocks"
                ]:
                    if block["type"] != 1:
                        continue
                    x, y, right, bottom = block["bbox"]
                    # MuPDF can report a subpixel from the previous or following page.
                    if bottom < 1 or y > h - 1:
                        continue
                    assert x >= -1 and y >= -1 and right <= w + 1 and bottom <= h + 1, (
                        w,
                        h,
                        chapter,
                        i,
                    )
                    assert (
                        abs(
                            (right - x) / (bottom - y)
                            - block["width"] / block["height"]
                        )
                        < 0.01
                    )
                    count += 1
        assert count == n_images, (w, h, count, n_images)
        print(
            f"{w} x {h} · {count} illustrations in bounds, original proportions preserved"
        )
