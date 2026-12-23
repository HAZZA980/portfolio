# Sera GT verification

The test server served the files under a nested portfolio directory. The primary suite used Playwright Chromium and local assets. The automated correctness tests used reduced motion for repeatability. The live screen recording, rapid selections and timing run used normal motion.

## Behaviour

| Area | Observed result |
| --- | --- |
| Reference specification | Verde Bosco, 21″ Forgiata bronze wheels, Giallo brakes, carbon splitter and fixed wing reached £161,050. Ducktail substitution gave £158,350. Undo restored £161,050. Nero gave £159,250. |
| Fitting | Wing shortcut gave £152,800 from factory. Undo, redo and a burst of wing, ducktail, lip and wing requests ended at the expected totals. The wireframe capture identifies the blade geometry. Thirty successive rear replacements retained the expected price. |
| Failure handling | Blocking roof-glass.glb kept the £148,000 factory car. Retry after restoring access reached £152,500. Forced WebGL context loss exposed the fallback. Restoration returned to the wing build at £152,800. |
| Sharing and history | A reference fragment reconstructed the correct total. Unknown options reverted to defaults. A/B kept the original and edited prices distinct. Save, duplicate, confirmed delete and reload worked. |
| Export and print | A 1920 × 1080 PNG downloaded. The print handler populated Nero in the specification, decoded the image, called print and hid the interactive UI in print media. Native print output was not physically tested. |
| Accessibility and fallback | Arrow-key paint selection worked. The factory still was labelled when WebGL was disabled. With storage also blocked, the reference link retained pricing and Save offered a link. A full WCAG audit is outstanding. |
| Layout | Captures cover 1440 × 900, 390 × 844 and 844 × 390 CSS pixels. The latter two were desktop viewport simulations. |
| WebKit | Playwright WebKit loaded the live model, fitted the wing and undid it with the expected totals and no page errors. This does not establish Safari or iOS compatibility. |

## Rendering measurements

These short samples measured requestAnimationFrame intervals on a headless Chromium software GPU using SwiftShader. They include renderer and browser scheduling costs. They are useful for regression checks. Hardware performance is still unknown.

| Viewport | Orbit | Wing fitting | Light sweep |
| --- | ---: | ---: | ---: |
| 1440 × 900 at 1× | 5.7 fps / 176 ms | 6.1 fps / 164 ms | 6.3 fps / 159 ms |
| 390 × 844 at 3×, resolution capped | 10.3 fps / 98 ms | 8.6 fps / 117 ms | 10.3 fps / 97 ms |

The first orbit samples were 4.1 and 7.7 fps. Adaptive rendering lowers resolution after consecutive slow frames and returns to full detail when idle. See baseline.json and performance.json. The requested 60/30 fps targets were not demonstrated. Before release, profile the same interactions on a hardware GPU and a mid-range phone. Prioritise wheel level of detail, reducing draw calls and a lighter reflection shader for small displays. Check memory with repeated swaps, print pagination and cabin camera collision paths.

## Remaining review

Physical iOS Safari, Android Chrome, desktop Safari and hardware-accelerated desktop Chrome remain unverified. The test suite does not certify optical realism, all part clearances, frame-perfect animation timing, GPU resource residency or screen-reader behaviour. The prototype uses procedural geometry and a simplified interior. Further production art and a user review round remain open. The video is a silent capture of the running UI. The contact sheet includes all 37 catalogue selections, including the factory choices.

## Archive and Firefox checks

The extracted deployment ZIP loaded from a nested directory in Chromium with no missing or off-site resources. It restored the reference configuration and accepted the ducktail substitution. Playwright's Firefox build failed to initialise the headless compositor. A separate run with installed Firefox did not return a test result. Firefox remains unverified.
