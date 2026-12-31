"""Optional ZIP packaging. Run from the source folder using Python 3."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

# The optional ZIP excludes third-party Netflix media and both gallery links.
def public_page(name):
    before, private = Path(name).read_text().split("        <!-- LOCAL PREVIEW START -->")
    _, after = private.split("        <!-- LOCAL PREVIEW END -->\n")
    return (before + after).replace('across six', 'across five')

files = [Path(name) for name in (
    ".htaccess", "case-studies.html", "experience.html", "skills.html", "Heartstone Banking/index.html",
    "Altitude/index.html", "Altitude/CREDITS.md", "Veloce/index.html", "Veloce/LICENCES.md",
    "Picturehouse/index.html", "Picturehouse/app.js", "Picturehouse/styles.css", "ClearCare/index.html",
)]
for folder in ("portfolio-assets", "Heartstone Banking/assets", "Heartstone Banking/css",
               "Heartstone Banking/js", "Picturehouse/assets",
               "Altitude/assets", "Altitude/css", "Altitude/js",
               "ClearCare/assets", "ClearCare/css", "ClearCare/js",
               "Veloce/assets", "Veloce/css", "Veloce/js", "Veloce/vendor"):
    files.extend(p for p in Path(folder).rglob("*") if p.is_file()
                 and not any(part.startswith(".") for part in p.parts)
                 and "renders" not in p.parts and "exporters" not in p.parts
                 and p.parts[:2] != ("portfolio-assets", "scenes")
                 and p.name not in ("image-prompts.txt", "netflix.webp", "TextureUtils.js"))
assert all(p.is_file() for p in files)
with ZipFile("Harry-Pape-Portfolio.zip", "w", ZIP_DEFLATED) as release:
    for page in ("index.html", "projects.html"):
        release.writestr(page, public_page(page))
    for path in sorted(files):
        release.write(path)
