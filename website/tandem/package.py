"""Build the local HTML and Feather downloads with deterministic ZIP entries."""
import base64
import hashlib
from pathlib import Path
import subprocess
import sys
import zipfile

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
APP = SITE / "public" / "tandem"
WHEEL_SHA = "256a107ffb18f7a54b30d30d837f758882fa67a9845fd907ca2588368d56caa6"


def archive(name, files):
    with zipfile.ZipFile(APP / name, "w") as out:
        for path, data in sorted(files.items()):
            if isinstance(data, Path):
                data = data.read_bytes()
            info = zipfile.ZipInfo(path, (2026, 12, 31, 0, 0, 0))
            info.external_attr = 0o100644 << 16
            out.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


def firmware(wheel):
    if hashlib.sha256(wheel.read_bytes()).hexdigest() != WHEEL_SHA:
        raise ValueError("Expected the pinned Adafruit BLE 10.1.5 wheel.")
    files = {"CIRCUITPY/" + f.name: f for f in (HERE / "feather").glob("*.py")}
    files["README.md"] = HERE / "feather" / "README.md"
    with zipfile.ZipFile(wheel) as lib:
        for name in lib.namelist():
            if name.startswith("adafruit_ble/") and name.endswith(".py"):
                files["CIRCUITPY/lib/" + name] = lib.read(name)
            if name.endswith("/licenses/LICENSE"):
                files["Adafruit-BLE-LICENSE.txt"] = lib.read(name)
    assert "Adafruit-BLE-LICENSE.txt" in files
    archive("Tandem-Feather.zip", files)


def inline_html(html):
    js = subprocess.check_output([
        "node", "-e",
        "process.stdout.write(require('esbuild').buildSync({entryPoints:['public/tandem/desk.mjs'],"
        "bundle:true,format:'iife',minify:true,write:false}).outputFiles[0].text)"
    ], cwd=SITE, text=True)
    css = (APP / "desk.css").read_text()
    font = base64.b64encode((APP / "manrope.woff2").read_bytes()).decode()
    css = css.replace("manrope.woff2", "data:font/woff2;base64," + font)
    qr = base64.b64encode((APP / "check-qr.svg").read_bytes()).decode()
    html = html.replace('./check-qr.svg', 'data:image/svg+xml;base64,' + qr)
    icon = base64.b64encode((APP / "mark.svg").read_bytes()).decode()
    icon = "data:image/svg+xml;base64," + icon
    html = html.replace('"./mark.svg"', '"' + icon + '"').replace('"mark.svg"', '"' + icon + '"')
    html = html.replace('class="brand" href="./"', 'class="brand" href="./Tandem.html"')
    html = html.replace('./Tandem-Feather.zip', './public/tandem/Tandem-Feather.zip')
    html = html.replace('<link rel="stylesheet" href="./desk.css" />', '<style>' + css + '</style>')
    html = html.replace('<script type="module" src="./desk.mjs"></script>',
                        '<script type="module">' + js + '</script>')
    if 'src="./desk.mjs"' in html or 'href="./desk.css"' in html:
        raise ValueError("Update inlining for the new template")
    return html


def local():
    html = (APP / "index.html").read_text().replace("<body>", "<body data-local>")
    assert "data-local" in html
    headers = (APP.parent / "_headers").read_text().split("/tandem/*")[1].split("\n\n")[0]
    files = {"README.md": HERE / "README.md", "PLAN.md": HERE / "PLAN.md",
             "feather/README.md": HERE / "feather" / "README.md",
             "serve.mjs": HERE / "serve.mjs", "Tandem.html": inline_html(html),
             "public/_headers": "/tandem/*" + headers, "public/tandem/index.html": html}
    for name in ("check-qr.svg", "check/index.html", "check/check.css", "check/check.mjs", "meter.mjs", "motion.mjs", "frame.mjs", "desk.css", "mark.svg", "manrope.woff2", "manrope-LICENSE.txt", "Tandem-Feather.zip",
                 "actions.mjs", "bridge.mjs", "peer.mjs", "steps.mjs", "practice.mjs", "icons.mjs", "desk.mjs"):
        files["public/tandem/" + name] = APP / name
    archive("Tandem-Local.zip", files)


if __name__ == "__main__":
    firmware(Path(sys.argv[1]))
    local()
