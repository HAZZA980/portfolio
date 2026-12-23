# Heartstone Banking

[Launch Heartstone Banking demo](./index.html) · [Content guide](./index.html?mode=presenter#/guide) · [Design decisions](./index.html?mode=presenter#/decisions)

Harry Pape’s fictional current account prototype. Demo only · No real money. Open **index.html** in a modern browser. No build, package installation or server is required. Extract ZIP files first. The scripts, icons and image are local.

## One shared login

Give everyone **482916** and the ordinary [sign-in link](./index.html). Each person gets Sam Taylor’s current account. Balances and changes are independent for each tab. Sign out to clear the session between people. Refresh also returns the ordinary app to sign-in.

To change the six-digit code, edit `sharedAccessCode` at the top of **js/app.js** and update your private instructions. Keep it in quotes. This code is checked locally in the browser and is visible in the distributed source. It is for presenting fictional data only. Do not use it for access control or enter private banking credentials.

- **Pay someone** opens payment requests and saved payees. Choose Alex Morgan to start with £75 for dinner, or Jamie Reed to enter an amount. New payees follow the name-check journey. Payments also lists previous transfers.
- **Don’t recognise a payment?** on Home opens the purchase picker. Open a purchase to check the trading name, decide about freezing the card and review the report. Freezing by itself leaves the purchase unreported.
- [Presenter tools](./index.html?mode=presenter) open the separate launcher and controls. Copy scenario link gives you a customer URL that asks for the shared code first. For example, [open an account](./index.html#/demo/open) or [check a pending payment](./index.html#/demo/pending).
- The links in the table below skip the login for facilitated sessions. Presenter mode includes controls. Participant mode opens the task directly.

## Accounts, goals and activity

The desktop sidebar stays fixed while the page scrolls. On smaller screens, use the bottom tabs. Messages and the full Activity list are also available on Home. Leaving a form with unsaved details through the navigation opens a confirmation.

1. Choose **Accounts → Open an account** and select a current account or easy access savings. You can choose a nickname, fund the account from the original current account ending 2048 and add a savings goal. Leave the deposit empty to start at £0.
2. Review the opening balance and confirm. Each account has its own masked number, balance and activity. Select an account and use **Edit** to rename it or change a goal. The debit card belongs to the original current account.
3. Choose **Transfer money** to move funds between accounts. Check both balances before confirming. Select **Pay someone** to pay another person from a current account. Savings can be moved back to a current account first.
4. Choose **Activity** or **View all** on Home. Filter by account and type, search for a name, amount or reference and download the results as CSV. An internal transfer has a debit and a credit under the same transfer ID. Filtering by account shows only that side. Home shows the original account’s latest activity.

All accounts are fictional and held in this tab. Refresh, reset or sign out to return to the initial fixture. No interest, fees, real card issuance or remote accounts are involved.

[Desktop with savings](docs/screens/overview1440.png) · [Accounts on desktop](docs/screens/accounts1440.png) · [Accounts on mobile](docs/screens/accounts390.png)

## Explore or run a study

| Starting point | Presenter | Participant |
| --- | --- | --- |
| Existing account | [Home](./index.html?mode=presenter#/demo/home) | [Home](./index.html?mode=test#/demo/home) |
| Open a current account | [Open](./index.html?mode=presenter#/demo/open) | [Open](./index.html?mode=test#/demo/open) |
| Application check | [Extra review](./index.html?mode=presenter#/demo/review) | [Task](./index.html?mode=test#/demo/review) |
| Recipient check | [Mismatch](./index.html?mode=presenter#/demo/mismatch) | [Task](./index.html?mode=test#/demo/mismatch) |
| Enter an amount | [Insufficient funds](./index.html?mode=presenter#/demo/funds) | [Task](./index.html?mode=test#/demo/funds) |
| Safety question | [Scam concern](./index.html?mode=presenter#/demo/scam) | [Task](./index.html?mode=test#/demo/scam) |
| Review transfer | [Failure on first attempt](./index.html?mode=presenter#/demo/failed) | [Task](./index.html?mode=test#/demo/failed) |
| Waiting for a transfer | [Pending](./index.html?mode=presenter#/demo/pending) | [Task](./index.html?mode=test#/demo/pending) |
| Unfamiliar purchase | [Report](./index.html?mode=presenter#/demo/report) | [Task](./index.html?mode=test#/demo/report) |
| Card already frozen | [Frozen](./index.html?mode=presenter#/demo/frozen) | [Task](./index.html?mode=test#/demo/frozen) |

- Use **Demo controls** to choose a clean preset, reset the current one, copy its start link or open participant mode. On a pending transfer, mark it sent or return the money here. The check status action only reads the record.
- Work is held in memory within one tab. Refresh restores the preset in the URL. Reset stops processing and clears drafts, messages, payments, reports and card changes. Close leaves the task. A freeze stays in force when leaving a report. A second application or a new preset starts a separate demo.
- Only the starting scenario is shared. A local file link works on its own computer. For links others can visit, copy a link from your hosted version. Keep the query before the hash, for example `./index.html?mode=test#/demo/pending`. Unknown scenarios fall back to Home.
- All examples use 14 October 2026. Enter amounts in pounds with up to two decimal places. Other personal and account data come from fictional choices. The activity list is partial. The preset balance already includes the three initial rows.

## Edit wording

1. To try a change, open **Content guide** and expand **Edit** on an example. Choose **Apply wording**. Use the demo menu or controls in this tab to view it in context. Edits and decision notes disappear on reload. No AI service or external submission is involved.
2. To keep a change, open **js/content.js** in a text editor. Search for the visible sentence or the group key. For example, the group `'payment.pending'` holds the heading, explanation, action and message title. Change the text between the quotes, save and refresh. Use curly apostrophes in the wording. Keep quotation marks, commas and the names in braces such as `{amount}` and `{recipient}`. Write plain text.
3. Review both the scenario and Messages. Use `status` for shared status names, `money` for field errors, `account` for masking labels, `messages` for empty states and `*Decision` for case study commentary. The catalogue at the end associates each group with its purpose, trigger, fields, actions and variables.
4. The proposed wording on the Decisions page uses the same source strings as the demo. The frozen preset starts one step before the review. Choose **Continue** to see the comparison in context.

## Design and implementation

- [Linked flow sketches and inventory](docs/flows.html) cover the key routes and exception states. The editable design originals are HTML, **css/styles.css**, **assets/mark.svg** and **js/icons.js**. Palette and type are defined at the start of the stylesheet. The photograph is [from Unsplash](https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=2400&q=88). It is stored locally as **assets/highlands.jpg**. The mark and line icons are original vectors.
- **js/scenarios.js** holds recipients, start screens, fixtures, integer arithmetic, settlement and reporting. **js/accounts.js** handles additional account forms, internal transfers, activity filters and CSV downloads. **js/app.js** renders screens and handles input, history, dialogs and the simulated send timer. Only sent and reserved amounts reduce the balance. A settlement changes the original record and keeps earlier message events.
- To add a preset, add a short unique key to `starts` in **js/scenarios.js** pointing to an existing screen. Set its initial values in `fixture(key)`, including any required record or validated draft. Add the same key under `presets` in **js/content.js**. The drawer and allowlist use `starts`. For an entirely new outcome, also define the transition and view, then test the direct link and refresh in both modes.

## Move to a static host

1. Use **Heartstone-Banking.zip** for the site. It contains index.html at its root, alongside css, js and assets. Upload the extracted contents together at the root or in a subfolder. Retain file names, relative paths and case. No redirects, rewrites or API keys are needed.
2. Open index.html, try a scenario, refresh it and use Back. Check the image and styles load. The portfolio can stay on a different host.
3. The **Launch Heartstone Banking demo** link on the case study uses `demoDestination` in **js/content.js**. Change that one URL to the absolute hosted address if needed. For an independent portfolio, copy this standard HTML and replace the href with the hosted address.

```html
<a href="./index.html">Launch Heartstone Banking demo</a>
```

Public release is Harry’s decision. The handover archive contains editable materials and tests for private review. Keep research notes out of the hosted site.

## Review and testing

- [Estimate and options](docs/estimate.md) · [Facilitator sheet](docs/facilitator.md) · [Blank CSV](docs/results.csv) · [Checks and limitations](docs/testing.md)
- [Sign-in](docs/screens/signin1440.png) · [Home](docs/screens/home1440.png) · [Mobile sign-in](docs/screens/signin390.png) · [Mobile Home](docs/screens/home390.png) · [Presenter launcher](docs/screens/launcher.png) · [Name mismatch](docs/screens/mismatch.png) · [Amount correction](docs/screens/funds.png) · [Pending transfer](docs/screens/pending.png) · [Frozen card and report](docs/screens/frozen.png)
- To repeat the optional automated tests, use a separate Python environment with Playwright, its Chromium browser and a local axe-core file. Run from the source folder. The first script also creates screenshots and starts a temporary loopback-only server to check deployment paths. The second prints any flagged issues.

```sh
python3 tests/browser.py
python3 tests/accessibility.py /path/to/axe.min.js
```
