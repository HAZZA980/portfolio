# Portfolio checks · 22–23 December 2026

Headless Chromium 148.0.7778.96 on macOS via Playwright, using local files and an extracted copy of the public ZIP. The layout pass used 1× scale, 844px height at phone widths and 900px at larger widths.

| Check | Result |
| --- | --- |
| Responsive layout | No horizontal document overflow at 320, 390, 735, 768, 900, 1024, 1280 or 1440 CSS pixels in either project layout or any of the four skill groups. |
| Launch links | All six local cards opened the supplied apps in new tabs. Heartstone opened directly on the demo account. |
| Download | Chromium downloaded the CV from the homepage. Its bytes matched the portfolio copy, which also matches the original PDF. |
| Skills | Tested next and previous wraparound, keyboard navigation, mouse drag, expanded skill details, work history links and expanding or collapsing all roles. |
| Mobile interaction | Emulated touch at 390 × 844 on the extracted ZIP. Swiped from Digital development to Systems, tapped the next disclosure immediately and changed groups rapidly. Switched reduced motion on during the test. No script errors. |
| Accessibility | Local axe-core WCAG A and AA rule checks at 390 and 1440 returned no violations on the sampled pages after correcting the scroll offset for work history. Automated sampling cannot establish conformance. |
| No JavaScript | All four skill groups visible at 320px. The core content, demo links, email and PDF are plain HTML. |
| Deployment | 171 local references resolved in the ZIP for both root and /harry/portfolio/ path simulations. Opened extracted pages under a nested directory and checked the public covers and the skills navigation. Included app files match their supplied originals. |
| Size | The four public pages and supporting assets total about 977 kB including the homepage artwork, portfolio fonts, covers and illustrations, excluding the CV and standalone demos. Shared JavaScript is about 8.5 kB gzipped. These are file budgets, not mobile speed measurements. |

Still unverified on physical phones, Safari, Firefox and VoiceOver. No throttled network timings, live-host test or participant study. Demo testing covered launch and selected interactions. Confirm final copy, media rights and contact information before public distribution.

## Horizontal skill tabs

Chromium checks at 320, 390, 600, 768, 1024 and 1440 CSS pixels confirmed a single tab row, selected tab visibility, no page overflow and stable work history positioning when switching groups. Checked rapid changes, keyboard wraparound and switching to reduced motion during the transition. The skills view had no flagged axe-core violations at 390 and 1440 pixels.

## Individual skill transitions

Checked the Systems disclosures in Chromium at 320, 390, 768, 1024 and 1440 CSS pixels. The poster and deck dimensions remained stable across ordinary and interrupted selections. After isolating the illustration, compared the complete Systems poster at 390 and 1440 pixels during the Drupal transition, after selecting Drupal, XML, GA4 and Jira, and after eight rapid switches. All sampled images matched the starting capture byte for byte. Checked Space and Enter with reduced motion, all 19 native disclosures with JavaScript disabled, and the sampled Systems view with axe-core.


## Main navigation and work history

Chromium 148 activated native page transitions for Projects, Experience and Skills over HTTP on loopback and from local files. Both runs recorded intermediate heights during job expansion and collapse. Checked interrupted dropdowns, individual role links, legacy skills links, expand all, collapse all, keyboard selection and Back. Tested the three pages and both Experience tabs at 320, 390, 768, 1024 and 1440 CSS pixels. Local axe-core checks on Projects, Experience overview, Work history and Skills returned no violations at 390 and 1440. Native disclosures remain available on Experience and Skills without JavaScript.


## Selected project modals

Chromium 148 tested the grid and list at widths of 320, 390, 740, 768, 1024 and 1440 CSS pixels. The 740px test used a short 345px landscape viewport. Checked the Editorial, Technical and Key features labels and content for all five local projects. Verified cover, title and description clicks, keyboard selection, Escape, close button, backdrop dismissal and focus restoration. Both card and dialog links opened the corresponding standalone apps in a new tab. The launch action stayed visible on small screens. The extracted public ZIP passed rapid tab changes with emulated touch and retained all four direct launch links without JavaScript. Sampled axe-core checks on the Projects page and open Heartstone, Véloce and Altitude modals returned no violations at 390 and 1440 pixels.

## Homepage and Projects

Tested the homepage at 320, 375, 390, 760, 768, 820, 941, 1024, 1280, 1440 and 1920 CSS pixels. All four roles cycled and wrapped without horizontal page overflow or movement of the navigation. At 390 and 1440 pixels, checked intermediate animation frames, pause and resume by keyboard, switching to reduced motion, and axe-core A and AA rules. The sampled homepage checks reported no violations.

In the extracted ZIP, tested all three navigation links by touch, wordmark links back home, the legacy gallery fragment and the CV download. Downloaded bytes matched the portfolio CV. Verified the static title, navigation and project links with scripts disabled. Repeated the six-width project dialog checks on projects.html.


## Véloce and Altitude

Served the source folder and extracted release over HTTP on loopback. Opened the two new demos from the project dialogs at 1440px and via direct links with touch emulation at 390px under a nested path in the release. Verified the 3D viewer loaded in Chromium with software WebGL and fitting the carbon wing changed the total to £152,800. Altitude’s default flight search returned AT104. No browser script errors were recorded. Véloce needs a web server for its module and model requests.

## Continuous page slides and arrows · 23 December 2026

Tested all 12 directed routes in Chromium 148 at 1440 × 900 over HTTP. Sampled horizontal position on each animation frame. Position continued to change as Projects and Experience crossed the centre of the viewport. Home to Skills passed through both pages. Skills to Projects passed through Experience. Checked Back and Forward, temporary frame cleanup, history length and switching to reduced motion during a long jump.

Tested all eight previous and next links by keyboard on desktop and by touch at 390 × 844 from local files and from a nested directory in the extracted release. The end arrows wrapped in a single step. Checked both arrows at the top and bottom of every page at 320, 375, 390, 768, 1001, 1024, 1280 and 1440 CSS pixels. The animated WebP samples browser frames and allows additional reading time at the selected destinations.

Checked the four pages at 390 and 1440 pixels with axe-core, which reported no violations in the sampled rules. Checked the page links without JavaScript, the simulated navigation fallback including both wrap directions, and recovery from a delayed intermediate page.

After scrolling Projects, checked the centre of the next arrow before, during and after the slide to Experience. It stayed at 384 CSS pixels from the top at 1152 × 768, 1094.5 at 768 × 1120 and 818.5 at 390 × 844. Both the native transition and the simulated fallback held those positions. Checked the next arrow on all four pages at eight widths. Its opacity changed from 64% to 100% on hover without any vertical movement.

## Project skills and overview · 23 December 2026

Checked all 15 skill options and the reset in grid and list views at 320, 390, 544, 740, 768, 891, 1024, 1280, 1366 and 1440 CSS pixels. Each selection displayed the matching project. At desktop widths, each row’s descriptions and launch links aligned even when labels wrapped.

Opened all five dialogs from the labels, switched through all four tabs and checked keyboard wraparound and focus restoration. At 390 and 1440 pixels, axe-core flagged no violations in the sampled rules on the gallery or Heartstone Overview. With JavaScript off, all 15 labels and five demo links remained visible. Checked the 12 skill options in the extracted public ZIP, filtered to Heartstone Banking and opened its demo from the dialog.

## ClearCare · 23 December 2026

Checked the six-project gallery in grid and list views at 320, 390, 544, 740, 768, 891, 1024, 1280, 1366 and 1440 CSS pixels. Content Design and Accessibility returned both Heartstone Banking and ClearCare. Plain English returned ClearCare alone. Checked all four detail tabs and the focus return after pressing Escape. The gallery and ClearCare Overview had no violations in the sampled axe-core rules at 390 and 1440 pixels.

Tapping the ClearCare card’s demo link in mobile emulation opened its dashboard in both the source gallery and the extracted five-project public release. On desktop, launched the public demo from the dialog, opened Content design decisions, followed the appointment letter link and selected Easy Read. Verified that the packaged ClearCare files match the originals.

## Narrative project overviews · 23 December 2026

Checked all six project dialogs across the ten gallery widths. Each Overview displayed two paragraphs without section headings or definition lists. The Technical tab retained Languages, Architecture and Design patterns. Checked all four tabs, keyboard focus return and the visibility of Launch demo. Local axe-core checks of the gallery, Heartstone and ClearCare overviews returned no violations in the sampled rules at 390 and 1440 pixels.

## Experience tab order · 23 December 2026

Work history opened first at 320, 390, 768, 1024 and 1440 pixels. Checked Education, the legacy #overview link, #history and all three employer links, including in the extracted ZIP. Tested arrow keys, Home, End, Tab, Back, Forward, Expand all and Collapse all. Confirmed the animation runs with motion enabled and the sections keep the same order with JavaScript disabled. The narrow previews use full-height viewports to keep the navigation below the content.

## Shared header · 23 December 2026

Compared screenshots of the wordmark before and at five points during each of three slides, including Projects to Skills through Experience. The pixels matched at 1152 × 768, 390 × 844 and 740 × 345 in Chromium’s native transitions and the simulated fallback. The check started from a scrolled Projects page. Checked the active navigation link on arrival and inspected both directions between Home and Skills for repeated headers.

## Header underline · 23 December 2026

Checked all six routes between Projects, Experience and Skills at 1152 × 768, 390 × 844 and 740 × 345 in Chromium. At six points in each slide, the underline’s position and width tracked the page transition to within 1.1 CSS pixels in both the native and fallback animations. The two-page jumps ran continuously in both directions.

## Clean URLs · 23 December 2026

Verified the four clean paths and all five public demo directories using an isolated XAMPP server at the site root and in a nested release folder. Checked that opening an old portfolio .html address keeps query strings and fragments, including Education and links to individual roles. Checked reloads, the old gallery and skills links, and opening the Heartstone and ClearCare demos.

The linked previews, animated underline, keyboard and touch arrows, browser history, reduced motion and simulated fallback passed in Chromium. With scripts disabled, the arrows navigated the four HTTP routes at 390 and 1440 pixels. With scripts enabled, opening the local files from disk used explicit filenames. The existing public HTTP routes returned their respective page titles before deployment. These checks did not publish the changes.
