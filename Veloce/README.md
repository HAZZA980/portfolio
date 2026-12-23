# VÉLOCE / Sera GT

A standalone 3D configurator for a fictional two-seat grand tourer. The project runs in a browser using local ES modules, Three.js and glTF. All vehicle prices are illustrative.

## Preview and deployment

From the directory containing index.html, run `python3 -m http.server 8000 --bind 127.0.0.1`. Open [the overview](http://127.0.0.1:8000/) or [the £161,050 reference build](http://127.0.0.1:8000/index.html#build?v=1&paint=verde&wheels=forgiata&brakes=giallo&front=splitter&rear=wing-fixed). Opening index.html directly as a file can block ES modules.

For GitHub Pages, extract veloce.zip into the publishing directory. Keep index.html at that directory’s root alongside assets, css, js and vendor. No installation, bundler, backend or hosted 3D service is needed. A deployment below a repository path works with the same relative file structure. To share the reference build on your host, append the fragment below to its index.html URL.

```text
#build?v=1&paint=verde&wheels=forgiata&brakes=giallo&front=splitter&rear=wing-fixed
```

## Using the car

- Try the carbon wing opens Body, fits the wing, then commits £152,800 on the factory build. Undo restores the lip. Drag the car, use the wheel or pinch, or focus the canvas and use arrow keys and plus/minus. Double-tap a part to jump to its inspection preset.
- The camera menu includes manual views, orbit buttons, Keep my view and Wireframe. Wireframe reveals mount axes, object names and local bounding-box dimensions. The sun menu changes lighting and lamps. The door button in Configure controls either door.
- Compare creates snapshot A. Edit B, switch between views and finish with Done. The editable build survives the comparison. Reset view reframes only the camera. Reset car asks for confirmation.
- Review provides the breakdown, links to options, sharing, saves, PNG and print. Images reframe the entire vehicle from detail views. Local saves use only veloce.v1, with a maximum of five entries. Copy build link remains available with blocked storage. Print from Review to include the rendered specification.
- If WebGL fails, the labelled factory poster stays visible and prices still respond. A still does not represent custom selections. Image export requires an active renderer. If an assembly fails, retry it or cancel to keep the last complete selection.

## Editing guide

The editable source archive includes the development tools, browser tests and the complete static project. Work in metres with +Y up, nose +Z, the right-hand driver's side at negative X and the origin between the axles on the ground. The vehicle and assemblies are generated from editable surface functions, curves and primitives in tools/model.js. No proprietary modelling software is required.

1. Edit the longitudinal stations and surface functions for the silhouette. The shell, cabin, fascia, wheel, seat and assembly functions control the individual components. Export groups carry mount and hinge names. The base includes all factory assemblies.
2. Define a choice in js/catalogue.js. Its tuple contains the ID, name, pounds and optional finish colour. The catalogue converts pounds to integer pence. The first choice is the default. Use unique stable IDs within each slot. For an existing physical slot, supply assets/parts/SLOT-ID.glb containing an assembly group with the same fit nodes as the factory option. Each fit_NAME attaches at mount_NAME in local space. The four wheel names end in fl, fr, rl and rr. Provide assets/ID.jpg for a wheel thumbnail.
3. To regenerate GLBs, serve the source folder on port 8341. Run `python3 tools/export.py` with Playwright and Chromium installed. The exporter writes the generated GLBs over the corresponding files. Back up manual edits to GLBs first. The development exporter uses Three.js 0.169.0, matching the viewer.
4. Regenerate the opening poster with `python3 tools/preview.py` and the contact sheet and wheel thumbnails with `python3 tools/portfolio.py`. The latter needs Pillow. The camera targets, studio environment, shadows, render resolution, animation and export logic live in js/scene.js. Finish assignments, mount validation and fitting are in js/vehicle.js. Pricing, undo and fragment validation are in js/catalogue.js and js/build.js.
5. Run `python3 tests/run.py browser.py,chromium recovery.py performance.py` for the browser, recovery and timing checks. A test server starts on a temporary local port. Other targets include browser.py,firefox and browser.py,webkit. The optional record.py script requires imageio-ffmpeg. Run `python3 tools/package.py` after regenerating the portfolio to refresh SIZES.md and all archives.

## Scope and limits

This is a working procedural prototype. The interior, stitched details, underside, reflections and shadow are stylised. Panels and trim use approximated mounting surfaces. The camera uses presets and constrained orbit, with possible intersections during extreme close-ups. The studio uses generated light panels, gradients and a contact-shadow texture. The mesh files are indexed and grouped by material. They use no mesh compression extension or external texture decoder. See SIZES.md for transfer estimates and LICENCES.md for provenance.

The portfolio and production estimate ship separately. A production release still needs an artist's surface and fit review, physical-device GPU profiling, real Safari and mobile browser checks, assistive technology testing and client review. HTML print output depends on browser settings.
