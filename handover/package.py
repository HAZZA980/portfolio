"""Optional ZIP packaging. Run from the source folder using Python 3."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

# The Netflix demo is local only. See Netflix/README.md for media restrictions.
projects = Path("projects.html").read_text()
before, private = projects.split("        <!-- LOCAL PREVIEW START -->")
_, after = private.split("        <!-- LOCAL PREVIEW END -->\n")
public_projects = (before + after).replace('across six industries', 'across five industries')
files = [Path(name) for name in (
    ".htaccess", "index.html", "experience.html", "skills.html", "Heartstone Banking/index.html",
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
                 and p.name not in ("image-prompts.txt", "netflix.webp", "TextureUtils.js"))
assert all(p.is_file() for p in files)
with ZipFile("Harry-Pape-Portfolio.zip", "w", ZIP_DEFLATED) as release:
    release.writestr("projects.html", public_projects)
    for path in sorted(files):
        release.write(path)
