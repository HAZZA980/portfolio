# Harry Pape | Portfolio developer brief

**Version 1.0 · Responsive static website · HTML, CSS and vanilla JavaScript**

## 1. The commission

Build a portfolio that shows how Harry brings editorial judgement to digital products. The audience includes content design leads, digital publishing teams and product teams in film and television. Someone skimming on a phone should immediately understand what Harry does and be able to open any live project in one tap from its feature. Someone considering an interview should be able to follow the thinking behind a specific decision.

The finished site consists of a concise homepage, three individually linkable case studies and direct links into three standalone applications. Harry will supply the app folders. The portfolio developer owns the surrounding site, integration, motion, responsive presentation and testing. Quote separately for changes inside the apps.

## 2. Art direction — a digital publication

Use the visual language of a well-edited film and culture magazine. Set a confident serif headline against precise sans-serif navigation, generous margins and fine horizontal rules. Give the work room to change the mood of the page. A light editorial canvas frames Heartstone’s teal interface and Frame’s dark cinematic imagery.

**The signature detail** is a recurring editorial annotation. On each project image, place a small numbered marker beside one meaningful interface decision. Directly below the image, match that number to a one-sentence caption explaining the decision. On the case study, expand that same detail into a readable crop and an explanation. Keep the annotation visible without hover. On small screens, move the number into the caption if it would cover text. The marker is decorative and must never look like a button.

| Element | Direction |
| --- | --- |
| Palette | Warm paper #F8F7F2, ink #171815, secondary text #52554F, link blue #2147B5, rules #D5D6CE. Check contrast in context. |
| Type | Start with locally hosted Newsreader and a neutral sans such as Inter, subject to font licensing. Use Georgia and system sans fallbacks. Limit font files and weights. |
| Scale | Fluid headline 42–88px, project titles 32–54px, body 17–20px with 1.55 line height. Keep prose near 65 characters per line. |
| Grid | 12 columns, 1280px maximum content width, 24px desktop gaps. Switch to a single column when the copy or artwork becomes cramped. Use 20px mobile margins, 16px at 320px. |
| Imagery | Capture actual interfaces at high resolution. Use art-directed crops for phones. Keep key text legible. Avoid stock desk photos, generic device mock-ups and decorative gradients. |

Avoid splash screens, typewriter headlines, custom cursors, animated skill meters, carousels and scroll hijacking. Visitors should be able to skim all three projects at their own pace.

## 3. Homepage in reading order

### Header and opening

Place a text wordmark, Harry Pape, on the left. On the right place Work, About, Contact and CV. Use a slim sticky header with an opaque background and a fine rule after scrolling. On narrow screens keep Work and Menu visible alongside the name. Expand the remaining links inline. Support Escape, outside click and focus return. The header must never obscure a focused element or anchor target.

Use this draft introduction for design exploration, subject to Harry’s editorial approval.

> **I’m Harry Pape, a digital editor working across publishing and product design.**
>
> At Bloomsbury Publishing, I work on digital learning resources. My independent projects explore how people make decisions on screen, from checking a payment to choosing a film.

Keep the introduction compact. At 1440 × 900 show the first project title, both actions and a substantial part of its artwork. At 390 × 844 show the first project title and the start of its feature. Avoid a full-height welcome section. Put a quiet “Selected work” label directly above the projects.

### Selected work

Give each project a full-width editorial feature, separated by a rule. On desktop align four columns of text beside eight columns of artwork. Keep a consistent reading order across the three. On phones show title, question, actions, image and caption. All three features live in normal document flow.

Use the linked project title and artwork for the case study. Provide explicit **Read case study** and **Launch demo ↗** links. Never nest interactive elements. Add the project name to each link’s accessible name and indicate that demos open in a new tab. Use an ordinary link with target="_blank" and rel="noopener". Case studies open in the same tab.

| Order | Project and question | Image and proposed caption |
| --- | --- | --- |
| 01 | **Heartstone Banking** · Content design. How do you help someone decide whether to send a payment again? | Show the pending payment state. “The message tells people where their money is and whether they need to act.” |
| 02 | **Frame** · Product discovery. How do you help someone choose a film when they have 50 minutes to spare? | Show the quiz results with runtimes visible. “Each suggestion explains why it fits, so viewers can compare their options.” |
| 03 | **Owner-supplied project** · Choose a question that adds a different skill. If the choice is open, consider an editorial analytics dashboard. | Show one consequential interaction. Explain what the user can decide from it. Confirm the actual project before writing copy. |

These are proposed concepts. Verify each caption against the delivered interface. Never publish a placeholder, an invented client relationship or a launch button leading to an unfinished app.

### About, experience and writing

Include a short first-person profile of 80–120 words. Connect Harry’s editorial experience, interest in film and television, and approach to digital products. A supplied portrait is optional. Follow with up to three concise experience entries covering Bloomsbury Publishing, Funding Hero and Demon Magazine. Confirm role titles, dates and responsibilities against Harry’s approved CV. Use one specific contribution per entry.

Include two or three selected writing links if approved examples are available. Show title, publication, Harry’s contribution and a sentence describing the audience. Distinguish writing from editing or commissioning. For an edited article, credit its author. Omit the section if material is unavailable.

### Contact and footer

Close with “Get in touch”, a selectable email address linked via mailto, Copy email, LinkedIn and a clearly labelled CV PDF link. Announce successful copying politely. If clipboard access fails, keep the address readable and selectable. Include Back to top. Hide missing optional destinations. No contact form, fabricated availability claim or automatic download.

## 4. Case studies

Build separate HTML pages with unique titles, shareable URLs and a consistent structure. Aim for 400–650 words and three to five purposeful images each. The first screen must show the question, Harry’s contribution, the project status and a demo link when live.

1. **Summary.** Identify the audience, user task, project type, collaborators and scope. Attribute design, writing and development accurately.
2. **Problem.** Show the moment of uncertainty with an annotated screenshot and a brief scenario.
3. **Decision.** Compare two specific approaches. Put the alternatives side by side on desktop and stack them on mobile. Explain what each gains and loses.
4. **Interaction.** Show a three-step sequence with captions. Include an error, edge case or recovery route. Link directly to the relevant demo state where supported.
5. **Evidence.** Separate observed behaviour, fictional data and hypotheses. If the idea is untested, use “What I’d test next”. Never invent metrics, research participants or business outcomes.
6. **Reflection.** State one limitation and the next change worth testing. Close with Launch demo, All work and the next published project.

For Heartstone, compare “Processing” with the full pending message and ask whether the viewer would retry. For Frame, examine the mismatch between a 50-minute limit and a 30–60 minute filter. Compare visible runtimes with an exact time limit. This gives Harry a concrete trade-off to discuss at interview.

## 5. Motion specification

The central transition should connect the homepage image to the matching case-study hero. Use cross-document View Transitions where supported with a unique shared name per project. Use matching crops or crossfade when aspect ratios differ. Retain native navigation and Back behaviour in every browser. Never wait for animation before following a link.

| Trigger | Behaviour | Duration |
| --- | --- | --- |
| Initial render | Show heading and first artwork immediately. Supporting copy settles by 6px once. | 240ms |
| Feature enters view | Caption and rule ease into position over 10px. Trigger once using IntersectionObserver. | 300ms |
| Pointer over project image | Scale artwork inside a clipped frame to 1.025. Keep captions and labels still. | 320ms |
| Link hover or focus | Underline extends and arrow moves 3px. Focus outline appears immediately. | 150ms |
| Case study opens | Shared artwork moves into the hero while accompanying text crossfades. | 360ms |
| Menu opens or closes | Short fade and 6px vertical movement. Remove hidden links from tab order. | 180ms |
| Anchor link | Native smooth scrolling with sticky-header offset. | Browser controlled |

Use cubic-bezier(.22,1,.36,1) for entrances. Animate transform and opacity. Avoid layout changes, scroll listeners doing per-frame layout work and persistent will-change. Cancel interrupted animations cleanly. Never hide core content while waiting for JavaScript. Hover effects apply only to hover-capable devices.

With prefers-reduced-motion enabled, disable smooth scrolling, transforms, reveals and shared transitions. Support a live preference change. All interactions must remain immediate and understandable. Verify rapid clicking, repeated Back/Forward and opening links in a new tab.

## 6. Folder structure and integration

Keep the portfolio and all three app folders together at the deployment root. Proposed names are editable. Use precisely the supplied folder names and case, or agree renames before integration.

```text
portfolio/
  index.html
  heartstone-case.html
  frame-case.html
  third-case.html
  portfolio-assets/
    css/site.css
    js/site.js
    images/
    fonts/
    harry-pape-cv.pdf
  heartstone/index.html
  frame/index.html
  project-three/index.html
  README.md
```

- Put each complete app in its own folder alongside the portfolio index. Keep its assets and scripts inside that folder. Do not merge app files, embed iframes or load app styles on the portfolio.
- Use plain relative anchors such as ./heartstone/index.html and ./frame/index.html. Confirm ./heartstone/index.html#/demo/pending works before using it as a deep link. Never assume a route exists.
- Keep primary content and links in static HTML so the site works without scripts. Put the main demo URL once per page in a clearly marked block. Document both locations to update for each project. No runtime folder discovery, fetch requests or server rewrites.
- Deliver the third feature and case study as an unpublished template until supplied. Include instructions to replace the slug, title, question, caption, contribution, screenshot, alt text and URLs. Update next-project links. Exclude drafts from public navigation and the release ZIP.
- A draft with a completed write-up may be published as “Concept” without a live demo. Remove a launch link if the app is absent. Verify all destinations before release.
- Apps on the same origin share browser storage. Check for key collisions and destructive reset behaviour. Keep portfolio preferences under a unique prefix. Never clear the whole origin. Test app paths for root-relative assets before moving into a subfolder.
- Support free static hosting at both the domain root and a path such as /harry/portfolio/. No package installation, external framework, build step, database, paid service or tracking script.

## 7. Accessibility and performance

Target WCAG 2.2 AA. Include a skip link, landmarks, meaningful heading order, descriptive alt text, visible focus, 44px touch targets where practical and sufficient contrast. Keep screenshot text essential to the argument in the surrounding HTML. Support keyboard use, zoom, VoiceOver and high contrast. Avoid horizontal scrolling at 320 CSS pixels.

Optimise each crop using responsive AVIF or WebP with a fallback, intrinsic dimensions and sizes. Load the first substantial image eagerly. Lazy-load lower art. Never preload the three apps or their media. Budget 1 MB for the initial homepage transfer and 50 KB compressed for portfolio JavaScript. On a throttled mobile test target LCP within 2.5 seconds and CLS below 0.1. Record test conditions. Check interaction responsiveness and motion on a real phone.

Use unique page descriptions, a favicon and an approved social sharing image. Document any absolute sharing URLs that depend on the final host.

## 8. Acceptance and handover

| Test | Pass condition |
| --- | --- |
| First impression | After five seconds a reviewer can describe Harry’s work and identify the first project. Record observations. |
| Recruiter task | Starting on Home, open a demo, return, identify Harry’s contribution, then locate the CV and contact address without guidance. |
| Navigation | Back from each case restores the previous position. All work returns to the correct section. No dead links or nested controls. |
| App integration | Each supplied app loads independently, including assets and nested routes. Resetting one leaves the others intact. |
| Deployment | Root and subfolder builds work after refresh. No server routing or path changes needed. |
| Resilience | Disable JavaScript, block fonts and simulate a missing image. Core text, links and navigation remain accessible. |
| Motion | Rapid taps never block navigation. Reduced motion removes movement. Unsupported transitions fall back to ordinary links. |
| Devices | Test 320, 390, 768, 1024 and 1440px, 200% zoom, keyboard-only use, iOS Safari, desktop Safari, Chromium and Firefox. |
| Publication | Verify approved copy, project credits, contact details, PDF, image rights and link destinations. No placeholders in public output. |

**Delivery sequence** — First supply desktop and mobile homepage designs plus one case study. Then demonstrate the shared image transition and its reduced-motion fallback in a browser. Build the remaining pages, integrate supplied apps and run the acceptance checks. Include one feedback round before final handover.

**Final handover** — Provide an editable source folder, an upload-ready ZIP with index.html at its root, the unpublished template separately if needed, a short editing guide, image export sizes, licence notes, screenshots and a test log with known limitations. Include a checklist for adding the third app after launch. Quote the portfolio separately from any work on the standalone projects.
