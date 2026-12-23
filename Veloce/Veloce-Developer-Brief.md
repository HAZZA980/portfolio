# VÉLOCE / 01
## Luxury automotive website and live 3D configurator

**Developer brief · Harry Pape · Version 1.0**  
**Proposed vehicle** VÉLOCE Sera GT · Fictional Italian two-seat grand tourer  
**Delivery** Standalone portfolio experience for GitHub Pages

## 01 / The experience

A visitor sees a low, deep-red coupé under a long strip of studio light. They drag to turn it, open **Configure** and choose a carbon rear wing. The camera moves to the rear quarter. The standard lip lifts away. Two supports and a carbon wing settle into the mounting points. The visitor rotates the car, sees the wing from underneath, changes the paint and opens the door. The wing is still there.

That sequence is the first milestone. The car itself is the interface. Every physical option offered in the configurator must be visible on the same persistent, freely inspectable 3D vehicle. The miniature, summary, comparison and saved build must agree with it.

**Creative objective** — Demonstrate art direction, product visualisation, JavaScript interaction and motion design. A recruiter should see the first meaningful transformation within 15 seconds of arriving, with no account, tutorial or forced intro.

**Technical boundary** — Use HTML, CSS and vanilla JavaScript with locally bundled Three.js and its required loaders and controls. This is the proposed exception to a library-free build. Use real-time WebGL geometry for the main experience. Still images are appropriate for editorial content and a clearly labelled fallback. A turntable video or set of full-car image swaps cannot satisfy the 3D requirement.

## 02 / Visual direction

Design an original silhouette with a long bonnet, a cabin set well back, muscular rear haunches, a continuous fine rear light and a compact tail. Keep the badge, lamp geometry and body surfaces original. Avoid recognisable manufacturer logos and replica models.

| Element | Direction |
| --- | --- |
| Composition | A full-bleed photographic studio, subtle horizon and grounded tyres. Low front three-quarter opening view with space around the nose. Preserve the entire silhouette at normal zoom. |
| Light | Long soft reflections articulate the flanks. Use a broad key, overhead strip, rim light and restrained contact shadow. Dark paint must retain surface detail. |
| Interface | Graphite #101113, warm ivory #F5F2EB, muted silver #B7B9BD. Use copper #DBA77B sparingly for emphasis. Put text over stable opaque surfaces where reflections would reduce contrast. |
| Type | Original widely tracked VÉLOCE wordmark. High-contrast editorial serif for the model name, precise sans serif for controls and tabular figures for prices. Locally licensed fonts with fallbacks. |
| Restraint | No generic dashboard tiles, animated particle fields, constant camera drift, oversized cursors or scroll hijacking. Material, light and mechanical movement carry the experience. |

**The visual signature** — A narrow studio reflection travels across the body once after the first paint change. Move the light or reflection in the scene so its shape follows the bonnet and doors. Keep the actual paint colour legible. Suppress the sweep during close inspection and reduced motion.

## 03 / Website structure

### A. Model introduction

Open with the working vehicle, a small wordmark, Sera GT title, starting price, **Configure your Sera** and **Explore the car**. Include a subtle drag hint and a visible shortcut labelled “Try the carbon wing”. This shortcut enters the configurator, applies the wing and exposes Undo. Both it and the ordinary wing selector must call the same JavaScript action.

Render an optimised matching poster immediately. Replace it seamlessly once the base car is ready. Keep navigation and specification text available throughout. Show determinate download progress only where reliable. Avoid a fake countdown or blank loading screen.

### B. Explore the car

Build three short editorial sections around the body line, wheel and brake assembly, and cockpit. Each uses a named camera position and one interactive detail. Visitors can inspect the wheel, switch on the lights and open the driver’s door. Scrolling naturally past the sections must work without capturing the wheel or touch input. Provide a persistent route into Configure.

### C. Configure

Keep one scene and one active build throughout. The desktop layout dedicates roughly 70% of the width to the vehicle, with a 340–420px selection panel. Place category navigation above choices, selected option and price clearly together, and the running total beside Review build. Never cover the part being changed with the panel.

On mobile, use a persistent 3D stage above a scrollable option sheet with compact and expanded positions. Reserve at least 40% of the visible height for the model while selecting. In short landscape view switch to side-by-side or full-screen inspection. The sheet has explicit buttons as well as gestures. Respect safe areas. Include a single-action way to hide all nonessential controls and inspect the vehicle.

**Categories** — Paint, Wheels, Brakes, Body, Roof, Interior, Review. Allow free movement between them. Keep Undo, Redo, Reset view, Lighting and Compare accessible. Reset view affects the camera only. Reset car requires confirmation and restores factory options.

### D. My build

Display the exact configured vehicle, an itemised breakdown, base price, extras and total. Include Edit links, Save on this device, Copy build link, Download image and Print specification. No dealership form, finance application or simulated purchase. Label pricing as fictional.

## 04 / Configurator inventory and pricing

Use one original Sera GT with a base price of **£148,000**. Every category below is in scope. Defaults are included. Prices are per complete option, including all four wheels or calipers where relevant.

| Category | Included | Selectable upgrades | Visible result |
| --- | --- | --- | --- |
| Paint | Rosso Sera | Nero £0 · Bianco £0 · Verde Bosco £1,800 · Blu Notte £2,200 · Argento Satinato £3,600 | Update every painted panel, including doors, mirror caps where painted and standard lip. Preserve glass, rubber, badges and carbon. |
| Wheels | 20-inch Opera silver | 20-inch Turbine black £2,400 · 21-inch Forgiata bronze £4,200 | Replace all four rim assemblies. Fit corresponding tyre geometry, keeping rolling diameter consistent. |
| Calipers | Graphite | Rosso £650 · Giallo £650 · Bronze £850 | Update four caliper finishes behind the spokes. Keep brake discs metallic. |
| Front | Standard lower trim | Carbon splitter £1,600 | Replace trim with a projecting carbon blade and visible underside. |
| Sides | Standard sills | Carbon side skirts £1,900 | Fit left and right skirt geometry along the rocker panels. |
| Rear | Body-coloured lip | Carbon ducktail £2,100 · Fixed carbon wing £4,800 | Remove the existing assembly and fit the selected profile. Wing includes two supports and blade. |
| Diffuser | Standard insert | Carbon diffuser £2,300 | Replace rear insert with a deeper finned assembly that clears exhaust tips. |
| Mirrors | Painted caps | Carbon caps £700 | Replace both outer caps while retaining glass and stalks. |
| Roof | Painted panel | Carbon roof £3,200 · Panoramic glass £4,500 | Swap the actual panel. Glass reveals the cabin. Include the matching interior headliner opening. |
| Seats | Touring | Carbon-backed sports seats £5,600 | Replace both complete seat assemblies, including visible shells and headrests. |
| Upholstery | Black leather | Cognac £2,800 · Ivory £3,100 | Update seat inserts, door inserts and lower dash while retaining the selected seat shape. |
| Stitching | Tonal | Red £450 · Ivory £450 | Apply visible seam detail across both seats, doors and steering wheel. Provide a macro view. |
| Steering wheel | Leather | Carbon and suede £1,400 | Swap rim and spoke assembly while retaining steering alignment. |

**Pricing contract** — Calculate totals in integer pence from the selected option IDs. Never increment a stored total on click. A new choice replaces the previous charge for its slot. Allow removal by choosing the included option. Show the change in total before confirmation where a replacement costs less.

**Reference build** — Verde Bosco, Forgiata wheels, yellow calipers, carbon splitter and fixed wing. Extras £13,050. Total **£161,050**. Changing the wing to the ducktail produces **£158,350**. Undo restores the wing and £161,050. Switching the paint to black from the reference build leaves every carbon component intact and totals £159,250.

## 05 / The 3D asset contract

A suitable modular vehicle is the main production dependency. Quote modelling, texturing, lighting and web engineering separately. Identify the artist or asset source before committing to a delivery date. Confirm that the licence permits modification and serving the model files publicly from GitHub Pages. A render-only licence is insufficient.

Supply editable source files and optimised glTF 2.0 binary assets. Use metres, Y up, vehicle nose towards +Z and a common origin at ground level centred between the axles. Freeze scale and check normals. Export a lightweight base including the default parts. Load alternative assemblies separately on demand. Keep the cabin complete enough to inspect through glass and open doors.

| Asset group | Required preparation |
| --- | --- |
| Body | Separate paintable panels, glass, grille, lights, lined wheel wells, underbody and removable standard parts. No duplicated default trim baked into the shell. |
| Wheels | Four named hub anchors FL, FR, RL and RR using vehicle-relative sides. Separate tyres, rims, discs and calipers. Model both visible faces. |
| Aero kit | Mounts for splitter, paired skirts, diffuser, rear lip, ducktail and wing. Include mating surfaces so replacements do not expose holes. |
| Cabin | Driver and passenger seats, door cards, headliner variants, steering hub, stitched surfaces and dashboard. Right-hand-drive layout for the UK edition. |
| Moving parts | Door pivots at real hinge positions, interior handle surfaces and clear swing paths. Mirror caps and door inserts follow the parent door. |
| Camera targets | Named anchors for front, rear, wheels, roof, sill, cockpit, seat and steering details. Include an inspection camera for every selectable option. |

All replacement parts must share the relevant mount’s coordinate space. Use explicit anchors such as mount_rear_aero, mount_wheel_fl and hinge_door_right. Store local offsets, orientation, reveal axis and travel distance per part. Do not eyeball placement in screen coordinates. Supply a debug view showing anchor axes, mesh names and bounds for the developer.

Use physically based materials with consistent scale. Separate base colour, roughness, normal and metallic maps where appropriate. Use clearcoat for gloss, softer reflections for satin, patterned carbon weave with believable scale and restrained leather grain. Bake only stable ambient shading. A removed spoiler must never leave a painted shadow behind.

## 06 / How a part is fitted

**Example interaction — fixed rear wing**

1. The visitor chooses Fixed carbon wing. Highlight the choice as loading. Keep the fitted lip and current price until the replacement is ready. Allow cancellation.
2. Fetch and decode the assembly if needed. Move to the rear three-quarter target only if guided views are on. Begin the camera move during loading. Dragging cancels the camera movement immediately.
3. Once the model is ready, lift the standard lip a short distance along its mounting axis and remove it. Lower the two supports onto the boot mounts, then seat the blade on both supports. The parts follow the car’s orientation from any viewing angle.
4. Finish with a short light change across the carbon weave. Commit one change to the build, price, history and accessible status. Announce “Fixed carbon wing fitted. Total £152,800” for a factory vehicle.
5. The wing remains attached during orbit, zoom, door opening, lighting changes, interior inspection and summary export. Undo reinstates the previous assembly, finish and price.

| Interaction | Motion specification |
| --- | --- |
| Paint | Blend colour and surface response over 300–450ms. Never fade the whole vehicle. |
| Wheels | Move the old set outward along local axle axes, replace off-hub and bring the new set into alignment. Keep discs and calipers fixed. Target 650ms. |
| Splitter, skirts and diffuser | Seat geometry along its own mounting direction over 400–550ms. Prevent movement through bodywork. |
| Wing | 160ms lip removal, 240ms support placement, 280ms blade placement. Use controlled deceleration without bouncing. |
| Door | Hinge rotation over 650ms. Reverse from the current angle on interruption. Never translate a flat door image. |
| Camera | Ease between viewpoints over 550–850ms. Follow a collision-free arc around the car. Keep the horizon stable. |
| Interface | 140–220ms colour, indicator and panel transitions. No delay before interaction. |

Treat the sequence as a stylised product visualisation. No loose parts or impossible overlaps should remain visible. Use time-based interpolation in requestAnimationFrame. Avoid tying speed to frame count. Reduced motion applies final transforms immediately, disables camera flights and leaves manual views available.

## 07 / Camera, inspection and lighting

- Provide free 360° horizontal orbit, constrained vertical orbit, pinch and wheel zoom, double-tap to frame a part, and Reset view. Use visible buttons for every essential gesture. Prevent clipping through the floor or body.
- Offer Front, Rear, Side, Wheels, Roof, Cabin and Detail presets. Fit the camera to the visible bounds after resizing. Preserve the selected viewpoint when changing colours.
- Guided views should move only when the selected area would otherwise be obscured. Offer a persistent **Keep my view** switch. If the visitor rotates mid-transition, finish the part change without taking the camera back.
- Cabin view opens the driver’s door and moves through the opening to a composed right-hand driving position. Provide seat and dashboard close-ups and a clear Exit cabin action. Restore the previous exterior view.
- Offer Studio, Daylight and Night. Change environment reflections, exposure, background and contact shadows consistently. Headlights and taillights have a separate on/off control. Night mode must preserve readable controls and visible body edges.
- Comparison stores a snapshot A. Let the visitor change build B, then switch A/B from an identical camera and lighting setup. Display changed options and the price difference. Toggling comparison must never overwrite the editable build or push history. Use one renderer on mobile.

## 08 / JavaScript architecture

Use a single source of truth for the committed build. Separate it from transient selections, load status, camera, door angle, lighting, comparison and undo history. Keep the option catalogue data-driven so an artist can add a wheel design through one manifest entry and its assets.

| Module | Responsibility |
| --- | --- |
| catalogue.js | Option IDs, labels, pence, default IDs, assembly files, anchors, finish bindings, camera targets and availability |
| scene.js | Renderer, lighting, shadows, resize, quality levels, context loss and disposal |
| assets.js | Local loaders, progress, decoder paths, deduplicated requests, cache budget and retry |
| vehicle.js | Mount lookup, fit validation, material cloning and part replacement |
| motion.js | Camera paths, fitting sequences, interruption and reduced motion |
| build.js | Actions, validation, pricing, immutable snapshots, undo, redo and reset |
| ui.js | Semantic controls, thumbnail choices, total, focus, mobile sheet and status announcements |
| share.js | Versioned links, local saves, image capture, specification and print layout |

Example option record

```json
{
  "id": "wing-fixed",
  "slot": "rear",
  "label": "Fixed carbon wing",
  "pricePence": 480000,
  "asset": "./assets/parts/wing-fixed.glb",
  "anchor": "mount_rear_aero",
  "camera": "rear-quarter",
  "sequence": ["support-left", "support-right", "blade"],
  "motion": "fit-wing"
}
```

**Selection pipeline** — Validate option, record latest request per slot, load assets, check the request is still current, prepare the new assembly, animate and commit. Late requests must never overwrite newer choices. Replace all four wheels as one transaction. Failure leaves the last valid model and price intact with Retry and Cancel. Block saving an incomplete swap or explicitly offer the last completed build.

Reapply active finishes to newly fitted parts. Choosing Cognac and then Sports seats must give the same final model as doing those actions in reverse. A slot in transition may depend on another slot. Resolve current material bindings at commit. Cancel pending requests on Reset, Undo or build restore. Dispose of unused GPU resources without destroying shared materials or textures.

## 09 / Save, share and export

Save up to five named builds in localStorage under veloce.v1 only. Include a small thumbnail, price and edited date. Support rename, duplicate, load and confirmed deletion. If storage is blocked or full, keep the current session usable and offer Copy build link.

Encode validated option IDs in a versioned URL fragment. Example for the reference build with omitted slots defaulting to factory options

```text
./veloce/index.html#build?v=1&paint=verde&wheels=forgiata&brakes=giallo&front=splitter&rear=wing-fixed
```

Opening a link on a clean device must reconstruct the same vehicle and price from the local catalogue. Ignore unknown IDs with a visible explanation. Never accept a price or arbitrary asset URL from the link. Loading a shared build must not overwrite local saves.

Export the current vehicle as a clean PNG using the selected camera, environment and fitted components. Aim for 1920 × 1080 with a smaller fallback on limited devices. Fit the complete vehicle if a close-up is active and explain the framing. Use a temporary render target and restore the live view. Print a specification with the image, option names, prices and total. The native print dialogue can provide PDF output.

## 10 / Performance, accessibility and deployment

Deliver a folder named **veloce** containing index.html, css/, js/, vendor/, assets/ and README.md. Use ES modules, a pinned local Three.js distribution and matching controls, loaders, environment files and decoders. Include licence notices. Keep all URLs relative and case-correct. Support GitHub Pages under a nested repository path. Document local testing via a static HTTP server. No install, build step, secret, paid API or hosted 3D viewer should be required for deployment.

**Initial engineering budgets** — Aim for a poster under 250KB, first interactive vehicle download under 8MB compressed including initial dependencies, and a complete mobile session under 30MB for the reference build. Load higher detail only when useful. Report actual results and propose trade-offs after the first asset test.

- Use compressed meshes and GPU-friendly texture compression where beneficial. Prefer 1K–2K assets for mobile. Load only the first environment and default car initially. Warm the wing asset after the user can interact.
- Aim for 60fps during desktop interaction and 30fps on a representative mid-range phone. Measure frame times during orbit, fitting and lighting changes. Cap pixel ratio and reduce shadow resolution or reflections before compromising part accuracy.
- Render on demand while idle. Pause background work when the tab is hidden. Test repeated material changes and context restoration. Keep the last committed configuration available if rendering fails.
- If WebGL is unavailable, show a clearly labelled still-image preview with accessible option controls, working prices and a text specification. Never present an unchanged photograph as the visitor’s custom build. Disable unavailable 3D exports with a reason.
- Target WCAG 2.2 AA for the interface. Use native radio groups, visible focus, text labels alongside swatches and a readable selected-options list outside the canvas. Support keyboard camera controls, touch targets around 44px, zoom and screen readers. Announce completed changes once. Avoid trapping page scroll over the car.

## 11 / Acceptance tests

| ID | Action | Pass condition |
| --- | --- | --- |
| 01 | Launch under a nested static path | Poster, car, controls, environments and decoders load without root-relative paths or external requests. |
| 02 | Fit the wing, then orbit 360° and inspect underneath | Two supports and blade remain attached. No lip, floating geometry or ghost shadow. |
| 03 | Change wing, ducktail and lip rapidly on a throttled connection | Final choice wins. One fitted assembly and correct total. |
| 04 | Fit 21-inch wheels and inspect both sides | Four correctly oriented wheels, grounded tyres, centred hubs and visible fixed calipers. |
| 05 | Apply carbon mirrors, repaint and open both doors | Caps stay carbon and follow the doors. Painted surfaces remain consistent. |
| 06 | Switch between roof types and inspect inside | Matching headliner, no duplicate panel or opaque glass opening. |
| 07 | Fit sports seats before and after upholstery and stitching | Both orders produce identical materials, geometry and prices. |
| 08 | Build the reference car, change to ducktail and undo | £161,050 → £158,350 → £161,050. Redo restores the ducktail. |
| 09 | Interrupt a guided camera move by dragging | User keeps camera control. The part still fits. |
| 10 | Simulate a failed part download | Previous model and charge remain. Retry applies the upgrade exactly once. |
| 11 | Compare A/B and return to the editor | Camera and lighting match. No edits lost or history changes. |
| 12 | Open the shared URL in a clean browser | Exact reference options and £161,050 total. Invalid options recover safely. |
| 13 | Download an image and print the build | Both match the selected parts. No controls, clipping or stale selections in the export. |
| 14 | Disable motion and complete a keyboard-only build | Every option is accessible without gestures. No automatic camera movement. |
| 15 | Rotate a phone and open the options sheet | Active part stays visible. No clipped actions or page scroll trap. |
| 16 | Disable WebGL and storage | Honest fallback, functional pricing, shareable configuration and no blank screen. |
| 17 | Repeat 30 swaps and restore a lost context | No accumulating duplicate meshes. Build restores with the correct price and camera. |
| 18 | Reset after saving a build | Factory price £148,000. Named saves and other portfolio projects remain untouched. |

## 12 / Delivery and sign-off

**Milestone 1 — Prove the hardest interaction.** Deliver an in-browser prototype of the original vehicle with orbit, one paint change, one wheel swap and the animated rear wing. Show desktop and phone performance. Include a wireframe or debug view proving that the wing is independent geometry. Review asset rights and costs at this stage.

**Milestone 2 — Art direction.** Supply desktop and mobile layouts, final hero composition, day and night lighting, material samples and the opening-to-configurator transition. Review dark paint, reflections and mobile framing.

**Milestone 3 — Complete vehicle.** Implement every option, cockpit, comparison, pricing, history and recovery state. Provide a contact sheet showing each variant fitted on the vehicle.

**Milestone 4 — Portfolio delivery.** Complete sharing, export, accessibility, performance tests and one revision round. Provide an upload-ready ZIP with index.html at its root, original editable assets separately, licence register, file-size report, browser/device results, known limitations and editing guide. Test current desktop Chrome, Firefox and Safari, iOS Safari and Android Chrome.

**Portfolio material** — Supply six clean screenshots and a short silent screen recording showing paint, wheel replacement, wing installation, a rear orbit and cabin entry. Include a direct link to the reference build. Document Harry’s contribution alongside the developer’s and artist’s work.

**Quotation requested** — Separate the original car model, optional assemblies, interior, material and lighting work, front-end engineering, optimisation, licences and testing. Identify reusable assets and any redistribution limits. If budget is limited, quote a smaller first release with paint, wheels, brakes and rear aero. Preserve genuine 3D fitting in any reduced scope and clearly list deferred options.

**Definition of done** — Someone can assemble a distinctive vehicle, inspect the actual fitted parts from multiple angles, reverse a decision and send a link that recreates the same car on another device. The whole experience runs from the portfolio folder without a backend.
