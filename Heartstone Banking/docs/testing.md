# Test record

Checked on 21 December 2026 with Playwright 1.60 and headless Chromium 148 on macOS. These are developer checks against the brief. No participant outcomes have been collected.

## Shared access and customer journeys

Checked the standard sign-in and Home screens at 320, 390, 768 and 1440 CSS pixels. The additional Playwright checks cover blank, short and incorrect codes, help, show and hide, successful sign-in, a prefilled payment request, reusing a payee, unfinished changes, sign-out, Back, clean re-entry, the report shortcut and a customer link to a pending payment. The presenter URL and facilitated test links remain separate from the standard sign-in.

## Accounts and fixed navigation

The additional browser checks passed at 320, 390, 768 and 1440 CSS pixels. They compare the navigation rectangle on different screens and after scrolling, cover an opening deposit that exceeds available funds, preserve a draft through Back and a cancelled exit, and open savings with £250.50 from account 2048. The goal was edited and £50.50 transferred back, leaving £200.00 in savings and £1,084.32 in the original current account. The combined available amount stayed at £1,284.32.

The same run checked equal source and destination rejection, insufficient balance, hidden Home amounts, activity search and the signed CSV rows for the savings account. A second current account was opened with £100. A £101 payment was blocked. Sending £24.10 left £75.90 in that account and a combined £1,260.22 across the three accounts. Sign-out cleared all additional accounts and transfers. The automated accessibility scan also covered the account list, setup, review, confirmation, account view, transfer form and Activity.

## Acceptance run

| ID | Automated result | Verified behaviour |
| --- | --- | --- |
| 01 | Pass | Blank choice flagged, previous selection retained, current address opens the account. |
| 02 | Pass | Extra review and application status show no active account. |
| 03 | Pass | Corrected mismatch and repeated Send produce one payment, one message and £1,209.32. Back does not submit again. |
| 04 | Pass | £250 blocked, £184.32 accepted, £0.00 available. Invalid precision, blank, zero, negative and non-decimal input rejected. |
| 05 | Pass | Repeated status reads followed by settlement retain one debit and £1,209.32. |
| 06 | Pass | Reload and return restore £1,284.32 and remove the action. |
| 07 | Pass | First attempt leaves the balance intact. Retry debits once. |
| 08 | Pass | Unsure leads to help without debit. No returns to review. |
| 09 | Pass | Leaving retains a freeze. Reporting later creates HB-1042. Unfreezing keeps it. |
| 10 | Pass | Reporting without a freeze leaves the card active. No second report action or refund. |
| 11 | Pass | Direct and refreshed participant presets, including an unknown key, at 320, 390, 768 and 1440 CSS pixels. |
| 12 | Pass | Keyboard-only opening, payment and reporting at 320 × 640. Tab, Space and Enter reach required controls. |
| 13 | Pass | Reset before the send timer expires leaves a clean preset after the timer interval. |
| 14 | Pass | Temporary static HTTP host at / and /projects/heartstone/. Participant pending link, reload, CSS, logo, scripts and Back verified. |

Additional browser checks covered session copy edits, hidden amounts in the accessibility tree, Escape and focus return, edits to recipient and amount, closing a draft, reporting Willow Grocers, drawer settlement with motion enabled, long recipient text and a £12,345.67 balance.

## Accessibility

The axe-core 4.10.3 run using WCAG A/AA tags through 2.2 reported no violations on the sign-in screen, customer Home, presenter launcher, guide, decisions, ten preset starts, main tabs and controls drawer. The layout check reported no document overflow at 100% and 200% root font size at the four target widths. The control-size check found no undersized visible buttons, links, summaries or fields on the audited pages. Radio buttons have a larger clickable label. Scenario tests ran with reduced motion, followed by a normal-motion smoke check.

| Foreground and background | Calculated contrast |
| --- | ---: |
| Dark ink on warm white | 13.43 to 1 |
| Secondary text on warm white | 5.88 to 1 |
| White on deep navy | 14.36 to 1 |
| White on primary teal | 6.78 to 1 |
| Navy on mint | 10.68 to 1 |
| Error red on pale red | 6.57 to 1 |
| Teal on warm white | 6.41 to 1 |
| Teal, blue, purple and amber on corresponding icon fills | 5.31 to 6.22 to 1 |

## Remaining checks and limitations

- The run used Chromium emulation. A live VoiceOver or NVDA session, physical phone keyboard, browser zoom, Safari and Firefox checks remain for human review. Check the focus order and announcements during transfer, corrections, drawer dismissal, and hidden balances. Confirm focus stays above the virtual keyboard and bottom navigation. Automated checks alone cannot establish WCAG conformance.
- Contrast measurements are for solid colours. The dark overlays on photography were visually reviewed at sampled widths. Check the exact crop and contrast on target devices if replacing the image.
- Timers, card restrictions, identity checks, payment updates and reports are simulated. Refresh starts the selected scenario again. There are no external submissions, real account sessions, analytics or permanent edits.
- Visual and editorial sign-off, usability sessions and a copy revision round based on those findings remain with Harry and the project team. No public site was released.
