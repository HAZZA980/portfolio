# Harry Pape · Portfolio

Open [the homepage](index.html) or [the private review page](handover/review.html) locally. The latter includes all three supplied apps and the first design proofs. The source folder is editable as delivered. No package manager, build step, account, database or API is needed.

## What is in the release

Extract Harry-Pape-Portfolio.zip and upload its **contents** together to the intended directory. Keep index.html at that directory's root. Static hosting at a domain root or a nested path works with relative references. Preserve capitals and the space in Heartstone Banking. Use HTTPS for clipboard support. Upload only the release contents, as the workspace also holds private material.

* [Heartstone Banking](heartstone-case.html) opens the supplied £75 scenario. The query selects participant mode and bypasses the fictional login. The presenter link in step three can return the money.
* [Picturehouse](picturehouse-case.html) opens the supplied cinema app. Choose Book tickets, a screening, and two adult tickets to reach the seat map. Its state is local, with no link straight to a seat selection.
* Frame was absent. Picturehouse takes the second slot provisionally. The supplied unofficial Netflix demo has catalogue search, profiles and lists. It has no Frame quiz. Its [README](Netflix/README.md) requires asset replacement before distribution. It stays local and outside the release. The third feature and case are [unpublished templates](handover/unpublished/).

## Editorial review before publication

Confirm the lineup, draft introduction, About text, voice, questions, project status and credits. Heartstone identifies Harry as its content designer. Picturehouse is presented as an independent editorial review. Confirm Harry's contribution and any writing, design or development collaborators. No client relationship, measured outcome or user study is claimed.

No confirmed public email, LinkedIn destination, CV, employment history, articles or sharing image was supplied. The public pages omit missing destinations. The profile uses the Bloomsbury information in the brief. Before adding jobs check each title, date and contribution against the approved CV. For articles include the publication, audience, Harry's contribution and the original author where relevant.

For one consolidated feedback round, review the desktop and phone proofs and the live pages. Check the line breaks, the usefulness of each note, the two project choices and both demo destinations. Record decisions and outstanding changes in [the test log](handover/tests.md), apply the changes and repeat the checks. Owner feedback is pending.

## Editing

1. Edit the introduction, features and profile in index.html. Each case is an independent HTML file. Keep the headers and footer navigation consistent. Use the same question, number, image and caption on both pages. Colours, spacing, responsive rules and motion live in portfolio-assets/css/site.css. Optional enhancements live in portfolio-assets/js/site.js.
2. Search for **Demo URL** in index.html and the corresponding case file. Heartstone uses `./Heartstone%20Banking/index.html?mode=test#/demo/pending` in index.html and heartstone-case.html. Picturehouse uses `./Picturehouse/index.html` in index.html and picturehouse-case.html. The closing action repeats the lead link with JavaScript. The lead remains a plain anchor without scripts. Check the separate presenter link in Heartstone if moving the app. Remove all affected links if a demo is withdrawn.
3. Use handover/unpublished/contact.html.txt for the contact block and navigation. Replace tokens, delete missing links and save the approved CV at portfolio-assets/harry-pape-cv.pdf. Check mobile wrapping, the PDF, keyboard access and the copy status with clipboard permission both granted and denied.
4. Once a sharing image is approved, export a 1200 × 630 image and add og:image plus descriptive og:image:alt to each head. Use the final absolute HTTPS host and deployment prefix for og:image, og:url and canonical links. Check each page URL separately.
5. To refresh the ZIP manually, archive the three public HTML files, portfolio-assets and just the app runtime files listed in handover/package.py. Optional helpers, run from the project folder with Python 3, are `python3 handover/package.py` and `python3 handover/check.py`. The first replaces the release archive. The second audits local references and size budgets.

## Images and licences

The features use real browser captures layered over the supplied project imagery. Heartstone combines the app header and receipt crops over the Highlands photograph. Picturehouse pairs the map with the supplied The Last Summer artwork. The three smaller images in each case come directly from the interaction. Preserve the original wording when refreshing captures.

| Asset | WebP widths and heights in pixels | JPEG fallback |
| --- | --- | --- |
| bank, cinema | 840 × 424, 1680 × 848 | 1680 × 848 |
| bank-mobile | 414 × 340, 828 × 680 | 828 × 680 |
| cinema-mobile | 414 × 450, 828 × 900 | 828 × 900 |
| pending, returned | 420 × 295, 840 × 589 | 840 × 588 |
| checked | 420 × 324, 840 × 647 | 840 × 646 |
| empty, selected, changed | 420 × 505, 840 × 1009 | 840 × 1008 |

Use the existing filename patterns, including the width suffix on WebP. The small height differences come from rounding. Recheck the marker position at each size. Markers hide on phones and the matching caption number remains visible.

Newsreader and DM Sans Latin WOFF2 files came from Google Fonts. SIL Open Font License texts are included in portfolio-assets/fonts. Picturehouse carries its own font and QR library notices. See [Heartstone's source notes](Heartstone%20Banking/README.md) for the Unsplash landscape and [Picturehouse's artwork notes](Picturehouse/assets/image-prompts.txt) for generated stills and posters. Verify publication rights, brand usage and credits before posting. The portfolio uses no remote font calls, tracking, cookies or storage.

## Adding the third project

- [ ] Confirm the actual app, permissions, title, contribution, collaborators and an editorial question. If Frame arrives, verify its time filters and visible runtimes before discussing a 50-minute limit.
- [ ] Keep its complete runtime folder beside index.html. Audit root-relative references, hash routes, reset logic and storage keys. Avoid origin-wide clearing.
- [ ] Insert handover/unpublished/feature.html.txt after the last feature. Save third-case.html.txt as the slug followed by -case.html at the root. Merge third.css.txt into site.css.
- [ ] Replace every double-braced token, including slug, discipline, title, question, metadata, status, caption, contribution, scenario, trade-offs, screenshots, alt text and URLs. Fill all three steps and include a recovery. Use the template image dimensions or adjust them to match the exports.
- [ ] Give both hero frames the same unique transition name. Align marker 03. Verify its caption remains informative without the image.
- [ ] Update Picturehouse's next link and the new case's next link back to Heartstone. Confirm tab behaviour. Remove demo links for an approved concept without an app.
- [ ] Add the case and app runtime files to handover/package.py. Retest the extracted release at both paths, refresh nested routes and check other apps after resetting one. Keep handover materials and unused drafts out.
