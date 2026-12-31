# Harry Pape · Portfolio

Open [Home](index.html), [Projects](projects.html), [Case Studies](case-studies.html), [Experience](experience.html) or [Skills](skills.html). Experience opens on [Professional Experience](experience.html#history). Select [Education](experience.html#education) for the two university entries. The readable source runs as static HTML, CSS and JavaScript with local fonts and images. You can edit and preview it without a build step.

The public paths are `/`, `/projects`, `/case-studies`, `/experience` and `/skills`. Keep the HTML filenames unchanged. The links are relative so a deployment in a subfolder works too. Old portfolio links ending in `.html` still load the original files. JavaScript updates the address without adding a history entry and keeps any query string or section link. Demo links point to their folders.

For a full preview, use XAMPP or run `python3 handover/serve.py` from the source folder and open [Projects](http://127.0.0.1:8000/projects). The preview server supports extensionless paths. When opening files directly from disk, enable JavaScript so the links use local filenames. Véloce needs HTTP or HTTPS for its JavaScript modules and 3D models. Opening the HTML directly from disk prevents those assets from loading.

## Production and GitHub Pages

The [Pages workflow](.github/workflows/pages.yml) builds and tests pull requests. A push to `main` or a manual run on `main` also deploys the tested `dist/` directory to [harrybuilds.online](https://harrybuilds.online/). Keep the Pages source set to **GitHub Actions** and the custom domain set to `harrybuilds.online` in the [repository settings](https://github.com/HAZZA980/portfolio/settings/pages). The workflow copies the tracked CNAME. Only the deployment job has Pages write access.

Use Node.js 24 and npm for production. The local preview and Playwright tests also use Python 3. Run these commands from the repository root.

```sh
npm ci --ignore-scripts
npx playwright install --only-shell chromium
npm run verify
npm run preview
```

Open [the production preview](http://127.0.0.1:8000/). Stop an existing preview before running the tests. Use `npm run build` to regenerate the site without launching a browser, or `npm test` to check an existing build. The build replaces only `dist/`. Edit the original files and commit the sources and lockfile. Leave generated files out of Git.

[The build script](scripts/build.mjs) minifies HTML, CSS and JavaScript, removes development comments and console/debugger calls, and emits no source maps. Content hashes in filenames let browsers reuse unchanged assets. The early navigation script stays separate from the deferred interaction script. Each demo has its own script bundle and stylesheet. The classic scripts keep their HTML order. Véloce bundles the supplied Three.js modules and loads the original models on demand.

The Pages build includes all six demos. It excludes handover documents, archives, test files, development tools and reference renders. The older five-demo distribution ZIP is a separate export. For a new demo, update the build list, check its media and licence files, and extend the [production tests](tests/production.spec.js). To roll back, revert the affected change on `main` and let the workflow rebuild.

## Homepage

The introduction in index.html cycles through Digital Development Editor, project lead, designer and programmer. The button beside the role pauses and resumes the reel. The heading has a single text equivalent for screen readers. With reduced motion or JavaScript disabled, the visual title stays on Digital Development Editor. When editing the roles, update both the text equivalent and the visible lines. The wordmark on each page links home. Featured work links to individual Bloomsbury studies. The independent project covers open the relevant concept dialogs on Projects. Older index.html#projects links open the gallery at `/projects#projects` when JavaScript is available.

## Demos

Each project has three skill labels. Use Filter by skill in either grid or list view, then choose All skills to restore the gallery. The menu uses the labels on the cards included in the current edition.

Select a project card or its plus button to open a concept case study. Most projects open with Challenge, which covers objectives, customer needs and assumptions. Design explains the alternatives and implementation priorities. Evaluation proposes KPIs and tests. Roadmap groups future work into three stages. The scenarios are simulated and the plans are illustrative. Navigate with the arrow keys, Home and End. Escape, the close button or a click outside the dialog returns to the card. The Launch demo link on each card opens the app directly in a new tab. The same link stays available inside the dialog. Without JavaScript the card links still launch the demos.

- Heartstone Banking opens a fictional current account in participant mode. Visitors can make a payment or explore card controls without signing in.
- Picturehouse opens with a conversion experiment backlog. The A/B test tab links to the same screening in two versions. Append `?pricing=control` or `?pricing=early` to the demo URL to compare the normal flow with a signed-out ticket price breakdown. The default demo remains unchanged. The [GA4 ecommerce plan](https://developers.google.com/analytics/devguides/collection/ga4/ecommerce) is a specification only. The dashboard uses fictional mobile and desktop cohorts in `setupFunnel` in `portfolio-assets/js/site.js`. It combines counts before calculating rates, with an approximate 95% interval for the difference in conversion between independent groups.
- Netflix opens the supplied unofficial browsing demo in both the source and Pages builds. Its [README](Netflix/README.md) says third-party media must be replaced before distribution. The public ZIP omits this card, its cover and the Netflix folder. The source retains all six apps.
- Véloce opens the Sera GT configurator. Try the carbon wing to see a new part and price. The release includes the vehicle, assemblies, local Three.js runtime and licence files. The development tools, reference gallery and source archives stay out of the release.
- Altitude opens the flight search. Use fictional traveller profiles. Demo scenarios also cover cancellations, check-in and refunds. The release includes the original asset credits.
- ClearCare opens a fictional patient portal. Choose View design decisions to compare the original and revised wording, or open a letter to switch between the standard, plain English and Easy Read versions.

## Case studies, experience and skills

Keep the full professional studies in `case-studies.html`. The study IDs follow the original links, independently of the display order. Old links such as `/experience#study-04` open the corresponding study on the new page. The Skills page links to both professional evidence and independent demos.

[Professional Development](experience.html#professional-development) includes ongoing practice. Add only completed courses to `completedCredentials` in [credentials.js](portfolio-assets/js/credentials.js). After checking the certificate or issuer record, set `verified` to `true`. Each object needs a `title`, `issuer`, `completedOn` (YYYY-MM-DD) and `category`. Optional fields are `logo`, `image` and a public HTTPS `verificationUrl`. Use local image paths relative to experience.html, for example under `./portfolio-assets/credentials/`. The same fields work for LinkedIn Learning, Google, Salesforce, Microsoft and other issuers. Leave unknown optional fields out. Unverified records and those with missing or future dates stay hidden.

Use the `paths` category for completed learning paths. They appear in rows above the individual courses. Use `subject` for a short display name and keep the full certificate name in `title`. Add a short `description` to enable the certificate modal and a `pathUrl` for the original LinkedIn Learning page. Other categories become expandable course lists in first appearance order. Both formats support an optional `duration` such as `1h 10m` and an optional `instructor`. Keep the deferred credentials script before the site script so the course groups are ready when the shared disclosure controls initialise.

To add a single-page certificate, save the original PDF and a lossless WebP rendering with the same filename stem in `portfolio-assets/credentials/`. Set the matching entry’s `certificate` field to that stem without the extension. The viewer opens the WebP fitted to the available space and uses the same image for zooming. The build publishes both files, including any dates and certificate IDs printed on them.

If a course has certificates from multiple programmes, keep one course entry and map the programme labels to their filename stems in the `certificate` field. Each programme gets its own viewer button.

The Skills page presents eight competencies, native expandable evidence links and a technical toolkit. Keep the original fragment aliases when editing competency IDs.

Each section has its own URL. The page order is Home, Projects, Case Studies, Skills and Experience. Content slides left when moving forward and right when moving back. All five pages share a stationary header. The blue underline moves with the page transition and resizes to fit the selected link. Longer jumps glide through every intervening page in one continuous motion. The chevrons stay fixed as content slides past. Select one to move a single page, wrapping between Experience and Home. They brighten on hover or keyboard focus. On narrower screens they sit at the bottom with destination labels. Only the destination enters browser history. Reduced motion disables the slide. [Preview the navigation](handover/screenshots/page-slides.webp).

Browsers with cross-document View Transitions animate from the old page to the new one. Other browsers can animate clicks before following the link. Intermediate views load the relevant HTML files in temporary, non-interactive frames. Keep the five pages together and allow the site to frame its own pages. If loading takes longer than 900 milliseconds, navigation goes straight to the destination. The two end arrows use a temporary session storage value to distinguish a one-step wrap from a full journey. If storage is unavailable, the links still open their destinations via the full route.

Work history supports individual dropdowns and an expand-all control. The section links and individual employer URLs work with browser history. Older links to experience.html#skills redirect to the Skills page when scripts are available.

The Funding Hero walkthrough in `case-studies.html#study-07` uses fictional examples in `portfolio-assets/js/workflow.js`. Each function has six steps. The viewer can pause, choose a function or select a step. Reduced motion starts with manual controls. A text example remains available without JavaScript.

- Edit skills in skills.html and work history in experience.html. Keep section IDs for older links.
- Edit project descriptions and URLs in projects.html. Each card has one primary demo link. Picturehouse also includes two preview links inside its template. The modal copies that link and the four blocks inside the card’s template, in tab order. Preserve the LOCAL PREVIEW comment pairs in both index.html and projects.html for the archive helper. The ClearCare card uses its own hospital illustration and mark from ClearCare/assets. The other cards use WebP covers in portfolio-assets/covers. Check the crop in both layouts after changing a cover.
- All five pages share the same header and footer markup. Update their email links and the homepage’s Get in touch link together. The email is from the résumé. The phone number appears only in the downloadable PDF.
- Replace portfolio-assets/harry-pape-cv.pdf to change the download. Update the size in the download links' accessible labels. The current PDF is an exact copy of the supplied document.
- Shared styles live in portfolio-assets/css/site.css. The homepage adds portfolio-assets/css/home.css. Page transitions use portfolio-assets/js/navigation.js, which loads before the first paint. Shared interactions live in portfolio-assets/js/site.js. The seven study diagrams live in portfolio-assets/illustrations.

## Optional five-demo ZIP

Extract Harry-Pape-Portfolio.zip and upload just its contents, retaining folder names and case. Keep index.html at the root of the chosen directory. HTTPS enables clipboard support. The plain email link and manual selection remain available without clipboard access. The ZIP includes the full supplied PDF with its contact details. Confirm the details and image rights before publishing. No upload was performed.

The release files can be edited directly. Optional maintenance commands from the original project folder are `python3 handover/package.py` to recreate the release ZIP and `python3 handover/check.py` to validate it. To add a publicly cleared demo, include its runtime files in the packaging helper, remove its exclusion from the validation script and link the verified entry point. Confirm any replacement media licences before distributing. Keep draft and handover material out of the release.

The homepage uses an original London book illustration. See the [artwork notes and prompt](handover/illustration.md). The Projects page uses crops of the project images and the apps' marks. Heartstone's landscape source is credited in its README. Picturehouse provides local artwork notes in assets/image-prompts.txt. Newsreader and DM Sans Latin WOFF2 files came from Google Fonts and include their SIL Open Font License texts. Picturehouse retains its own font and QR notices. There are no third-party tracking scripts or remote font requests on the five portfolio pages.

See [test results](handover/tests.md) and [design proofs](handover/review.html). The earlier case studies are retained privately in handover/archive for reference.
