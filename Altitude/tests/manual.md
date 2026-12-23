# Verification log · 22 December 2026

Automated results use Node with an in-memory document, storage and clock. They exercise the actual scripts, generated markup and state handlers. They do not measure rendered layout or real browser event delivery. No participants were observed.

| Brief ID | Automated evidence | Browser follow-up |
| --- | --- | --- |
| 01–04 | Passed £316 purchase, £326 and back, SKY10 £290.40, £178 outbound-only calculation | Inspect receipt, fare selector and one-way preview |
| 05–06 | Passed departure filtering, occupied and child constraints, limited family allocation | Check date error focus, map and list |
| 07–08 | Passed seat loss with saved extras, saved £296 accepted as £316 | Check copy and decision before acceptance |
| 09 | Passed failed attempt followed by retry, repeated handler and restore | Try rapid pointer presses |
| 10–12 | Passed AT108 £0 change, AT112 automatic £20 credit, refund preview exit, £178 and £316 refunds and repeat guard | Inspect old and new flight comparison |
| 13 | Passed voluntary change abandoned without changing pass or booking | Check cancellation and credit labels |
| 14–15 | Passed one pass after restore, watermark markup and exact time boundaries | Print or save PDF and check watermark on paper |
| 16–17 | All twelve preset states and reset isolation passed in memory | Test real hosts and reset with unrelated saved data |
| 18 | Pending | Complete the cancellation task by keyboard with reduced motion |

## Browser test plan

Local Firefox failed to initialise. Chromium was blocked by the macOS process sandbox, and an unsandboxed browser run was declined. No browser, VoiceOver, print, PNG export or device results are claimed. The HTML case study files contain the generated interface at three checkpoints. They are not browser screenshots.

Optional repeatable browser checks are in browser.py. In a development environment with Python Playwright and Chromium installed, run `python3 tests/browser.py captures` from altitude. It starts temporary loopback servers at the site root and its parent, checks preset URLs and keyboard navigation, exercises the booking at five viewport widths, and writes screenshots and a demo pass PDF. Use an isolated directory containing only the project and handover when running the checks.

| Manual task | Result |
| --- | --- |
| Open the root and nested paths at 320, 390, 768, 1024 and 1440 CSS pixels. Repeat at 200% zoom. Check clipped text, scroll, focus and sticky total. | Pending |
| Use VoiceOver and keyboard only. Navigate airport suggestions, type dates, select profiles and assistance. Verify announced price changes, validation and focus return. | Pending |
| Use arrow keys and list filters on the same seat map. Check child placement, occupied seat message, scroll position, paid selection and free automatic assignment. | Pending |
| In reduced motion, rebook AT108 using only Tab and Enter. Inspect check-in, new itinerary and unchanged return. | Pending |
| Use a slow connection, disable images, deny local storage and refresh a saved trip. Check the warning and usable form. | Pending |
| Print itinerary and one pass in portrait, then save PDF. Verify the gate, seat, reference and watermark. | Pending |
| Check case study PNG exports in the intended presentation browser. | Pending |
| Conduct anonymous participant sessions and revise based on observed issues. | Pending |
