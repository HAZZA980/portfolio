# Harry Pape · Portfolio

Open [Home](index.html), [Projects](projects.html), [Experience](experience.html) or [Skills](skills.html). Experience opens on [Work history](experience.html#history). Select [Education](experience.html#education) for the two university entries. The source folder runs as static HTML, CSS and JavaScript with local fonts and images. No package installation, API, database or build step is needed.

For a full preview, serve the portfolio directory using XAMPP or run `python3 -m http.server 8000 --bind 127.0.0.1` in that directory and open [Projects](http://127.0.0.1:8000/projects.html). Véloce needs HTTP or HTTPS for its JavaScript modules and 3D models. Opening the HTML directly from disk prevents those assets from loading.

## Homepage

The introduction in index.html cycles through digital editor, programmer, project lead and designer. The button beside the role pauses and resumes the reel. The heading has a single text equivalent for screen readers. With reduced motion or JavaScript disabled, the visual title stays on digital editor. When editing the roles, update both the text equivalent and the visible lines. The wordmark on each inner page links home. Older index.html#projects links open the gallery on projects.html when JavaScript is available.

## Demos

Each project has three skill labels. Use Filter by skill in either grid or list view, then choose All skills to restore the gallery. The menu uses the labels on the cards included in the current edition.

Select a project card or its plus button to open the Overview. Each overview expands the card description into a short account of the problem and the design choices behind the demo. The first-person text is a draft based on the supplied demos. Review the rationale and proposed improvements before publication. Switch between Overview, Editorial, Technical and Key features by clicking or using the arrow keys, Home and End. Escape, the close button or a click outside the dialog returns to the card. The Launch demo link on each card opens the app directly in a new tab. The same link stays available inside the dialog. Without JavaScript the card links still launch the demos.

- Heartstone Banking opens a fictional current account in participant mode. Visitors can make a payment or explore card controls without signing in.
- Picturehouse offers film listings, seat selection and simulated checkout.
- Netflix opens the supplied unofficial browsing demo on the local Projects page. Its [README](Netflix/README.md) says third-party media must be replaced before distribution. The public ZIP omits this card, its cover and the Netflix folder. The source retains all six apps.
- Véloce opens the Sera GT configurator. Try the carbon wing to see a new part and price. The release includes the vehicle, assemblies, local Three.js runtime and licence files. The development tools, reference gallery and source archives stay out of the release.
- Altitude opens the flight search. Use fictional traveller profiles. Demo scenarios also cover cancellations, check-in and refunds. The release includes the original asset credits.
- ClearCare opens a fictional patient portal. Choose View design decisions to compare the original and revised wording, or open a letter to switch between the standard, plain English and Easy Read versions.

## Experience and skills

The résumé supplied on 22 December 2026 is the source for three roles, two education entries and 19 skills. Review the first-person skill examples before publication. They expand the short CV labels into explanations. The page makes no claims about proficiency levels or measured results.

Each section has its own URL. The page order is Home, Projects, Experience and Skills. Content slides left when moving forward and right when moving back. Projects, Experience and Skills share a stationary header. The blue underline moves with the page transition and resizes to fit the selected link. On longer trips to or from the header-free homepage, the header appears or disappears once at the edge of Home. Longer jumps glide through every intervening page in one continuous motion. The chevrons stay fixed as content slides past. Select one to move a single page, wrapping between Skills and Home. They brighten on hover or keyboard focus. On narrower screens they sit at the bottom with destination labels. Only the destination enters browser history. Reduced motion disables the slide. [Preview the navigation](handover/screenshots/page-slides.webp).

Browsers with cross-document View Transitions animate from the old page to the new one. Other browsers can animate clicks before following the link. Intermediate views load the relevant HTML files in temporary, non-interactive frames. Keep the four pages together and allow the site to frame its own pages. If loading takes longer than 900 milliseconds, navigation goes straight to the destination. The two end arrows use a temporary session storage value to distinguish a one-step wrap from a full journey. If storage is unavailable, the links still open their destinations via the full route.

Work history supports individual dropdowns and an expand-all control. The section links and individual employer URLs work with browser history. Older links to experience.html#skills redirect to skills.html when scripts are available.

The four skill tabs sit in a single horizontal row. On narrow screens the row scrolls to keep the selected tab in view. Visitors can select a tab, swipe across the panel, drag the artwork or use the previous and next buttons. With a category focused, use Left, Right, Home or End. Open a skill to see an example. Employer links reveal the relevant work history entry. Without JavaScript all four groups are present and the native disclosures still work.

- Edit skills in skills.html and work history in experience.html. Keep the ID of each panel paired with its tab's aria-controls. Keep job IDs matched to the example links.
- Edit project descriptions and URLs in projects.html. Each card contains one demo link. The modal copies that link and the four blocks inside the card’s template, in tab order. Preserve the LOCAL PREVIEW comment pair for the archive helper. The ClearCare card uses its own hospital illustration and mark from ClearCare/assets. The other cards use WebP covers in portfolio-assets/covers. Check the crop in both layouts after changing a cover.
- The three inner pages share the same header and footer markup. Update their email links and the homepage’s Get in touch link together. The email is from the résumé. The phone number appears only in the downloadable PDF.
- Replace portfolio-assets/harry-pape-cv.pdf to change the download. Update the size in the download links' accessible labels. The current PDF is an exact copy of the supplied document.
- Shared styles live in portfolio-assets/css/site.css. The homepage adds portfolio-assets/css/home.css. Page transitions use portfolio-assets/js/navigation.js, which loads before the first paint. All other behaviour lives in portfolio-assets/js/site.js. Four original SVG illustrations live in portfolio-assets/illustrations.

## Distribution

Extract Harry-Pape-Portfolio.zip and upload just its contents, retaining folder names and case. Keep index.html at the root of the chosen directory. HTTPS enables clipboard support. The plain email link and manual selection remain available without clipboard access. The ZIP includes the full supplied PDF with its contact details. Confirm the details and image rights before publishing. No upload was performed.

The release files can be edited directly. Optional maintenance commands from the original project folder are `python3 handover/package.py` to recreate the release ZIP and `python3 handover/check.py` to validate it. To add a publicly cleared demo, include its runtime files in the packaging helper, remove its exclusion from the validation script and link the verified entry point. Confirm any replacement media licences before distributing. Keep draft and handover material out of the release.

The supplied apps have not been edited. The homepage uses an original London book illustration. See the [artwork notes and prompt](handover/illustration.md). The Projects page uses crops of the project images and the apps' marks. Heartstone's landscape source is credited in its README. Picturehouse provides local artwork notes in assets/image-prompts.txt. Newsreader and DM Sans Latin WOFF2 files came from Google Fonts and include their SIL Open Font License texts. Picturehouse retains its own font and QR notices. There are no third-party tracking scripts or remote font requests on the four portfolio pages.

See [test results](handover/tests.md) and [design proofs](handover/review.html). The earlier case studies are retained privately in handover/archive for reference.
