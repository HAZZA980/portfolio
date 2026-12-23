# Altitude

Static airline prototype for Harry Pape. No installation, build, APIs or server-side routes. All flights and transactions are fictional. Use fictional profiles only.

## Launch and move

Open index.html in a modern browser. For consistent local storage across page loads, serve the folder over HTTP. For example, run `python3 -m http.server 8080 --bind 127.0.0.1` from its parent and open <http://127.0.0.1:8080/altitude/index.html>. Running the same command inside the folder serves the site at <http://127.0.0.1:8080/>.

For GitHub Pages, copy the lowercase altitude folder beside the other portfolio projects. Alternatively extract the upload ZIP directly into the target directory. The ZIP has index.html at its root. Commit to the existing Pages publishing source. No other project needs editing for the site to work. Use these links in the portfolio when ready.

```html
<a href="./altitude/index.html">Altitude</a>
<a href="./altitude/index.html#/demo/disruption">Recover a cancelled flight</a>
<a href="./altitude/index.html#/journeys">Journey map</a>
```

## Demonstrations

Each direct entry replaces its preset URL with the active page so refreshing keeps current progress. A new scenario replaces the previous scenario after confirmation. Exit demo restores personal trips. Use Demo scenarios to reset a fixture, clear Altitude data or move the selected trip into its check-in window. To hide presenter controls place `?mode=test` before the hash, for example [the cancellation task](./index.html?mode=test#/demo/disruption).

| Link | Starting state |
| --- | --- |
| [Book](./index.html#/demo/book) | Two adults, 14–17 June |
| [Family](./index.html#/demo/family) | One adult and one child, limited adjacent seats on AT104 |
| [Assistance](./index.html#/demo/assistance) | Choose support per traveller and flight |
| [Sold out](./index.html#/demo/sold-out) | 16 June, with alternatives |
| [Lost seat](./index.html#/demo/seat-lost) | 8A unavailable at review |
| [Declined](./index.html#/demo/declined) | First demo payment fails |
| [Resume](./index.html#/demo/resume) | Compare £296 saved against £316 current |
| [Change](./index.html#/demo/change) | Voluntary change with fee and fare comparison |
| [Disruption](./index.html#/demo/disruption) | AT104 cancelled, AT111 protected |
| [Refund](./index.html#/demo/refund) | £178 outbound or £316 whole trip |
| [Check in](./index.html#/demo/check-in) | 13 June 2027 at 15:00 UK time |
| [Pass](./index.html#/demo/pass) | Alex checked in, Sam still eligible |

For the reference checkout, keep the default search, choose AT104 and AT111, choose Light twice, then Alex Morgan and Sam Taylor. Give Alex 8A and Sam 8B on the outbound flight. Use automatic seating for both on the return. Add one outbound checked bag to Alex. The £316 review includes £256 in fares, £20 in seats and £40 in bags. SKY10 reduces it to £290.40. A new purchase gets a unique reference. ALT7Q2 is reserved for the sample trip.

## Source and state

- js/model.js defines the 12–25 June 2027 timetable, offsets, passenger profiles, seat constraints, eligibility, fare rules and the pure integer-pence price calculation. Flight times are local. Check-in deadlines use UK time. There are no midnight crossings in this inventory.
- js/state.js stores one versioned JSON document at altitude.v1. Personal and demo data have separate clocks, draft, bookings by reference, payments by draft ID, refunds by reference and leg, event ledger and passes by reference, leg and passenger. The query, step and pending change live beside them. Only confirmation writes a transaction. Navigating or refreshing only renders the saved state. Reset overwrites this one key. A storage error leaves in-memory state and a visible warning.
- js/ui.js contains the navigation, summaries and shared display functions. js/search.js handles inputs. js/booking.js handles flight choices through payment. js/manage.js handles paid bookings, cancellation, comparison, check-in and passes. js/router.js validates hash routes and handles actions, focus and history. No external scripts are needed.
- Requested checked bags are stored separately from included allowance. Automatic seats are free and allocated at confirmation. Each child needs an adjacent adult within a group of three. A voluntary change retains valid selections. A disruption preserves the original fare, and automatic replacement seating credits paid seat fees. A confirmed change clears only the affected passes.

## Checks and limits

Run `node tests/acceptance.cjs` using Node 18+ for the dependency-free model and journey suite. From the parent directory, `ALT_SNAPSHOT=handover node altitude/tests/acceptance.cjs` also regenerates the three standalone case study HTML views in the existing handover directory. See tests/manual.md for coverage and browser checks. Browser testing is separate from the Node suite.

The prototype assumes one active tab and one device. It cannot synchronise simultaneous edits, verify identities, synchronise seats across bookings, contact passengers or process real transactions. No personal data should be entered. Browser printing and storage depend on browser permissions. The local clock stays fixed until changed. On a static host the fragment is only interpreted by the browser.
