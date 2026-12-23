# Heartstone Banking | Banking app developer brief

**Project owner** Harry Pape · **Version** 1.1 · **Deliverable** Interactive, mobile-first web prototype

## 1. What to build

Build a fictional UK current account app called Heartstone Banking. A visitor should be able to open a demo account, pay someone and report an unfamiliar card payment. The most important moment is when something goes wrong. Can the person tell what happened, whether money moved and what they can do next?

This is an independent content design portfolio project. A recruiter should be able to explore a difficult decision within two clicks of landing. A usability participant should also be able to start on the home screen without seeing hints or outcomes. The same screens and state logic must serve both audiences.

### Scope for the first estimate

| Include in the core build | Price separately as extensions |
| --- | --- |
| Demo launcher, three complete journeys, account activity, card controls, contextual help, in-app messages, scenario controls, content guide and case study shell | Overdraft applications, financial support navigator, closing an account, scheduled payments, additional accounts, full help search, email previews and multilingual content |

Exclude real accounts, authentication, identity verification, banking integrations, live support, outbound messages, tracking, live AI and production deployment. No dead buttons or placeholder navigation. All balances, policies, timings and outcomes below are fictional product rules. No affiliation with Lloyds or any other bank should be implied.

## 2. Experience and navigation

**Landing page** — Show a short introduction, a working account preview and two clear entry points, “Explore the app” and “Open a demo account”. Below these, show direct links to “Check a name mismatch”, “See a pending payment” and “Report a card payment”. Add links to the content guide and design decisions. Avoid a long marketing page.

**App shell** — Keep “Demo only · No real money” visible on every screen. Show Home, Payments, Card and Help in the bottom navigation on mobile. On desktop, use a compact side navigation or a centred mobile-width app with a separate scenario panel. Keep the app usable when that panel is hidden. During a task, replace global navigation with Back and Close. Close asks “Leave without finishing?” only when there are unsaved changes. Offer “Keep going” and “Discard changes”. Never imply that leaving reverses a completed action.

**Home** — Greet Sam, show the available balance, a labelled hide/show balance control, “Pay someone”, card status, recent activity and a Messages link. Each activity row shows a name, date, signed amount and status. Open a detail view on selection. Mask amounts throughout Home when hidden, including accessible names. Help links directly to reporting a payment and explaining payment states.

**Visual direction** — Calm, editorial and easy to scan. Use a deep navy header (#102D3C), warm white background (#F8F9F6), dark teal primary buttons (#00675D) with white text and deep red errors (#A52628). Verify every combination used. Use a system sans serif, tabular figures, 16px minimum body text, 24–32px screen headings and an 8px spacing scale. Put the decision or status in the heading. Use one prominent action per step. Avoid decorative charts, fake device chrome and celebratory animation on sensitive screens.

## 3. Demo data and shared rules

Use a fixed demo date of 14 October 2026. Start each fresh session with the following fixture. Recent activity is a partial history already reflected in the starting balance.

| Item | Initial value |
| --- | --- |
| Account holder | Sam Taylor, demo current account ending 2048 |
| Available balance | £1,284.32 |
| Debit card | Ending 6742, active |
| Saved recipient | Jamie Reed, demo account ending 1180 |
| New recipient | Alex Morgan, demo account ending 4431 |
| Recent activity | North Quay Travel, −£86.40, 14 Oct, card payment · Willow Grocers, −£24.10, 13 Oct, card payment · Salary, +£1,900.00, 12 Oct, credit |
| Standard transfer | £75 to Alex Morgan, reference “Dinner” |
| Messages and reports | Empty, with helpful empty states |

- Use selectable fictional recipient and identity cards. Never ask for a real name, account number, address, password, PIN, document or card details. Simulate corrections with fixture choices. Amount is editable. Use preset references including “No reference”.
- Store amounts as integer pence. Accept 75, 75.5 and 75.50 and display £75.00, £75.50 and £75.50 respectively. Reject zero, negative, blank, malformed or excessive precision without silently rounding. Allow an amount equal to the available balance.
- Keep state in memory for the current tab. Refresh restores the selected scenario. Reset clears drafts, activity changes, messages, reports, card changes and outstanding timers. Explain this behaviour in demo controls.
- Save a draft when moving back one step. Recheck the name when recipient details change and revalidate the amount on review. Submitted results must survive in-app navigation. Browser Back must never replay a submission.

## 4. Journey A — Open a demo account

**User goal** — Understand what opening an account involves and what happens if a check needs more work.

| Screen | Content and behaviour |
| --- | --- |
| A1 · Before you start | “Open a demo current account”. Explain the three steps in order. Pick a sample profile, check the details and see the result. State “Use the details provided. You won’t need to upload anything.” Start with “Choose a profile”. |
| A2 · Profile | Offer Sam Taylor with two sample address records labelled “Current address” and “Previous address”. Show a labelled radio group, no default. If blank, show “Choose an address for Sam.” |
| A3 · Review | Show chosen profile and address with a Change link returning directly to review after editing. Button “Submit demo application”. Explain this only starts a simulated check. |
| A4 · Outcome | Current address opens the account. Show “Your demo account is ready” and “Go to account”. Load the standard account once. Previous address shows “Check Sam’s address” and “You selected a previous address. Choose the current one to continue.” Return to A2 with the selection preserved. |
| A5 · Extra review scenario | Override a successful check with “We’re reviewing your application”. Show “You don’t need to send anything else. You can check the status here.” Provide “View application status” and “Return to demo menu”. No account access from the pending application. |

Show progress as “Step 1 of 3” through “Step 3 of 3” on A1–A3. Starting an existing account demo is a separate session. Never show the pending applicant a successful opening notification.

## 5. Journey B — Pay someone

**User goal** — Check the recipient and amount, decide whether to continue and know the payment status.

1. **B1 · Choose a recipient.** Show Jamie Reed and “Pay someone new”. Jamie goes to B4. A new payment starts at B2.
2. **B2 · Add details.** Show a demo payment request for Alex Morgan. Let the user choose “Alex Morgan” or “Alex Moore” against the same masked account. “Check details” runs the simulated match. No saved recipient is created yet.
3. **B3 · Name check.** A match displays “The name matches the account” with the name and masked number. A mismatch displays “The name doesn’t match” and “You haven’t sent any money. Check the details with the person you’re paying.” Offer “Change details” and “Cancel payment”. Block sending until corrected. This is a prototype rule.
4. **B4 · Amount.** Show the recipient, balance, pound prefix, decimal keyboard and optional reference selector. Empty field error “Enter an amount.” Invalid format error “Enter an amount like 25 or 25.50.” Insufficient funds show the requested sum, available balance and “Change amount”. Keep the field editable.
5. **B5 · Review.** Show recipient, account ending, amount, reference and available balance after sending. Provide specific edit links. Use “Send £75.00” with a dynamic amount. Keep Cancel visible. No money moves before this action.
6. **B6 · Result.** Disable repeat submission immediately. Announce “Sending payment…” while processing. Show recipient, amount, status, date, demo reference and a relevant next step. Link to the same record from Home and Messages.

### Payment outcomes

| Scenario | Customer copy | Required state change |
| --- | --- | --- |
| Sent | “You sent £75.00 to Alex Morgan.” / “View payment” | Deduct once to £1,209.32. Add one sent activity record and one message. |
| Pending | “Your £75.00 payment is pending.” / “We’ve set the money aside. Don’t send it again while it’s pending.” / “Check status” | Reserve £75 once. Available balance £1,209.32. Show one pending record. Checking status reads the record without retrying. |
| Confirmed failure | “We couldn’t send your payment.” / “No money has left your account.” / “Review and try again” | Balance unchanged. No sent record. Preserve the draft. Simulate success on the next confirmed attempt. |
| Scam concern | Before submission ask “Has someone asked you to move money to keep it safe?” Offer “Yes”, “No” and “I’m not sure”. | Yes or unsure stops the transfer and offers “Get help” or “Cancel payment”. No returns to review with the question marked answered. No debit until confirmed. |

Generate all amounts and names from state. In demo controls, allow a pending payment to be marked sent or returned. Sent uses the existing reservation. Returned restores £75 once. Update the original record and add a status message. Never show a retry action on a pending payment. The standard app offers no manual settlement control.

## 6. Journey C — Report an unfamiliar card payment

**User goal** — Inspect a transaction, decide whether to freeze the card and understand the difference between freezing and reporting.

| Screen | Content and behaviour |
| --- | --- |
| C1 · Transaction | Select North Quay Travel from activity. Show £86.40, date, card ending and “I don’t recognise this payment”. Help also offers a picker of eligible card transactions. |
| C2 · Check | Show the demo merchant’s trading name “Quayside Tickets”. Ask “Do you recognise this payment now?” Yes returns to the transaction. No or unsure opens C3. |
| C3 · Card control | “Freeze your card?” Explain “In this demo, freezing stops new card purchases. It doesn’t report this payment.” Offer “Freeze card” and “Continue without freezing”. If already frozen, show the existing status and Continue. |
| C4 · Review | Show payment, current card status and “You haven’t reported this payment yet.” Offer “Submit demo report” and “Leave without reporting”. Leaving preserves any freeze. |
| C5 · Confirmation | “We’ve recorded your demo report.” Show reference HB-1042, transaction, card status and “No refund has been made. You can follow the report in Messages.” Link to “View report”. |

The Card tab supports freezing and unfreezing independently, with confirmation and updated status throughout. Unfreezing never closes a report. A report creates one message and marks the transaction “Reported”. Reopening shows “View report” instead of another submission. No real bank is contacted. Never imply a guaranteed refund or a real investigation.

## 7. Presenter controls and direct links

Provide a labelled “Demo controls” drawer outside customer navigation. Each preset loads a clean, deterministic fixture. Confirm before discarding work. Support shareable URLs using only allowlisted scenario keys. Use the following routes or document equivalent paths.

| URL | Starting state |
| --- | --- |
| #/demo/home | Standard account |
| #/demo/open | A1, normal outcome |
| #/demo/review | A3, current address, extra review enabled |
| #/demo/mismatch | B3, Alex Moore selected. Correcting to Alex Morgan clears the warning. |
| #/demo/funds | B4, £184.32 available, £250 entered, validation visible |
| #/demo/scam | B5, scam question shown before confirmation |
| #/demo/failed | B5, next confirmed attempt fails once |
| #/demo/pending | B6, one pending £75 payment already reserved |
| #/demo/report | C1, North Quay Travel |
| #/demo/frozen | C3, card already frozen |

Support ?mode=test to hide the launcher, scenario controls, portfolio commentary and outcome hints. Retain the demo label. Keep this mode throughout navigation. Unknown presets fall back to Home. No scenario should require editing code or opening developer tools.

## 8. Content design deliverables

Harry owns the editorial decisions. The developer should supply a documented way to change copy without touching component logic. Keep UK English strings in a single JavaScript content file. Give each message a stable key, purpose, trigger, heading, body, action labels and named variables. Include validation errors, accessible labels, empty states and message previews. Reuse status definitions across screens.

**Example entry**

```json
{
  "key": "payment.pending",
  "trigger": "transfer_reserved",
  "heading": "Your {amount} payment is pending",
  "body": "We’ve set the money aside. Don’t send it again while it’s pending.",
  "action": "Check status",
  "messageTitle": "Payment to {recipient} pending"
}
```

**Content guide** — Build an editable #/guide page with rendered examples of headings, buttons, field hints, errors, status messages and notifications. Use sentence case, UK dates, active verbs and specific actions. Explain technical terms on first use. State what happened, what it means and what the person can do. Avoid blame, jokes, unexplained codes and unsupported promises.

**Design decisions** — Build #/decisions with three example comparisons. Each needs the initial wording, proposed revision, rationale, trade-off, test question and link to the working screen. Label untested ideas as hypotheses. Include an optional field for an AI suggestion and the editor’s reason for accepting or rejecting it. No live AI service is needed.

| Initial wording | Proposed wording | Question to test |
| --- | --- | --- |
| Insufficient funds | You have £184.32 available. Enter £184.32 or less. | Can the participant correct the amount unaided? |
| Processing | Your £75.00 payment is pending. We’ve set the money aside. | Does the participant understand whether to send it again? |
| Card secured | Your card is frozen. You haven’t reported the payment yet. | Can the participant identify the remaining step? |

## 9. Engineering and accessibility

- Use semantic HTML, CSS and vanilla JavaScript. Deliver a portable folder with index.html, css/styles.css, js/content.js, js/scenarios.js, js/app.js and local assets. Load scripts with defer in dependency order. No framework, package installation or compilation should be needed. No server, database, secrets, remote fonts or paid dependency should be required.
- Separate fixture data, state transitions, copy and presentation. Use stable payment and report IDs. Ignore duplicate submit events. Cancel timers when resetting. Derive the balance from posted changes and outstanding reservations. Test all terminal states.
- Build reusable components for the app shell, progress indicator, amount field, recipient summary, status panel, transaction row, error summary, confirmation dialog and message detail. Use native HTML controls wherever practical.
- Target WCAG 2.2 AA. Check keyboard-only operation, visible focus, logical reading order, zoom, reduced motion and a screen reader. Move focus to the page heading after navigation and return focus to the opener after closing a dialog. Associate field errors with inputs, announce asynchronous status changes once and pair colour with text. Avoid automatic timeouts.
- Test at 320, 390, 768 and 1440 CSS pixels. Use touch targets of at least 44 × 44 CSS pixels. Ensure sticky controls never obscure fields, errors or focused elements. Test long names, £12,345.67, enlarged text and the mobile keyboard.
- No real personal information, payment processing, external submissions or persistent analytics. Do not request camera, contacts or location access. Include a clear demo disclaimer in the page title and shared preview.

### Portfolio hosting and portability

The portfolio and the demo can live on separate free static hosts. Provide a standard “Launch Heartstone Banking demo” link for the case study. The owner must be able to change the destination by editing one URL. No embedding or specific portfolio builder is required.

Use relative asset paths such as ./css/styles.css and hash routing. Read test mode from the query before the hash, as in ./index.html?mode=test#/demo/pending. Keep the query intact when changing views. Avoid domain-specific paths, server rewrites and external services. Deliver an upload-ready ZIP with index.html at its root and a short guide for moving the folder to another host.

## 10. Acceptance tests

| ID | Action | Expected result |
| --- | --- | --- |
| 01 | Open an account with the previous address, then correct it | Selection survives Back. Correcting it leads to one ready account. |
| 02 | Submit the extra review preset | Pending status remains available. No active balance appears. |
| 03 | Correct a mismatch, send £75 and double-click Send | One debit, one activity record, one message, £1,209.32 available. |
| 04 | Enter £250 with £184.32 available, then change to £184.32 | Original amount blocked. Corrected payment leaves £0.00. |
| 05 | Open pending, check twice, settle as sent | No duplicate debit. Balance remains £1,209.32. |
| 06 | Reload pending and mark returned | Balance returns to £1,284.32. A second return is impossible. |
| 07 | Trigger failure, review and retry | First attempt moves nothing. Second attempt succeeds once. |
| 08 | Answer “I’m not sure” to the scam question | Help is available. No payment or balance change. |
| 09 | Freeze the card, leave before reporting and reopen | Frozen status persists. No report exists until submitted. |
| 10 | Report without freezing, then revisit the transaction | Card stays active. One report, no refund, no duplicate action. |
| 11 | Open every preset directly in test mode, then refresh | Correct fixture restored. No presenter hints or blank routes. |
| 12 | Complete all journeys using keyboard only at narrow width | No trapped focus, hidden actions or horizontal page scrolling. |
| 13 | Reset during processing | Initial data restored. No delayed transaction or message appears. |
| 14 | Serve the same folder at the site root and under /projects/heartstone/ on a basic static host | Both load without edits. Open and refresh a shared pending link at each location. Verify styles, scripts, images and Back navigation. |

## 11. Usability study and portfolio evidence

Provide a short facilitator sheet with the following neutral tasks. Harry will recruit participants and interpret findings. The developer should make tasks repeatable and provide a blank results table. Do not populate it with invented outcomes.

1. “Sam has moved. Open a demo account using the address where Sam lives now.”
2. “You owe Alex Morgan £75 for dinner. You’ve been given these account details. Show me what you would do.” Start with the mismatch preset.
3. “Alex says the money hasn’t arrived. Find out what happened and tell me what you would do next.” Start with pending.
4. “You’ve spotted a travel purchase you didn’t make. Show me how you would deal with it.” Start on Home.

Record anonymous participant ID, task, outcome, time, where help was needed, understanding of the result and confidence from 1–5. Ask “What do you think happened?” before explaining anything. Capture the original and revised screen for each change. Use the first five sessions to identify problems worth retesting.

## 12. Delivery and sign-off

| Milestone | Review material |
| --- | --- |
| 1 · Flow and copy | Linked user flows, screen inventory, copy keys and low-fidelity wireframes including errors. Review with Harry before visual polish. |
| 2 · Working payment journey | Responsive shell, Home, a complete transfer, all payment outcomes and scenario controls. Confirm the balance logic and editorial workflow. |
| 3 · Complete prototype | Onboarding, card controls, reporting, messages, guide, decisions and test mode. Supply a private preview or locally runnable build. |
| 4 · Handover | Resolve defects, include one round of copy revisions after testing, provide source and editable design files, automated test results and known limitations. |

**Please return an estimate** broken down by milestone, with design and development time separated, plus any assumptions, recurring costs and optional features. Identify who will supply Figma files if design work is excluded. Include a README covering local setup, build, testing, editing copy, adding presets and resetting the demo. Provide a list of all demo links, a short accessibility test record and clean screenshots of the three key decisions. Public release is a separate decision for Harry.

**Definition of done** — Harry can open a direct link, demonstrate a difficult scenario, explain the wording, edit it in one place and rerun the journey without developer assistance. All core routes work, the acceptance tests pass and any outstanding limitations are documented.
