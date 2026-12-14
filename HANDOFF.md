# Points Compass — handoff notes

This file summarizes the product context for a coding assistant continuing work from this repository. It is a project brief, not a transcript of the original conversation.

## Product goal

Build an independent app that helps Virgin Atlantic Flying Club members find reward-seat availability and understand points plus cash costs. Search data should come from Virgin Atlantic's official Reward Seat Finder. The app should be useful without the user's copying browser responses or installing a Chrome extension.

## Product and UX decisions

- The interface is in English and uses a Helvetica-style system font with a restrained grey wireframe visual style.
- Search has origin, destination, journey type (one way or round trip), flexible dates or a specific calendar date, and a reward-voucher choice.
- Results emphasize the three cabins side by side: Economy, Premium, and Upper Class. Show Virgin Points, Saver status when Virgin marks it, reported cash taxes/fees, the chosen date, and a nearby lower-price option when available.
- A round trip is displayed as separate outbound and return legs.
- Specific-date calendar selection stays open until the user clicks outside. Round trips need departure and return dates, and dates between them are highlighted. The calendar's search horizon should follow the airline's currently available booking window.
- When a companion or upgrade voucher is selected, results and estimates should be limited to Virgin Atlantic-operated flights. Partner airline itineraries do not qualify for these vouchers.
- If the chosen dates do not qualify, offer the closest eligible date(s) and a control to move the search to them. Avoid a dead-end “no match” message when an alternative is available.
- Voucher calculations are estimates for a new reward booking. Red voucher cap is 75,000 points; Silver/Gold cap is 150,000 points at booking. A single voucher cap applies across the booking. Existing-booking or cash-ticket upgrades need booking-specific rules and a Virgin quote.
- Companion estimates based on per-seat reward search data must be labeled as estimates; the checker does not guarantee two seats or the exact booking total.
- Cash taxes, fees, and carrier charges are payable in money. Display the actual cash amount returned by Virgin when present; otherwise say it was not returned and direct the user to verify with Virgin.

## Current implementation

- `app.html`, `app.css`, and `app.js` implement the browser UI.
- `server.py` runs a local Python standard-library server on `127.0.0.1:8767` and queries Virgin Atlantic's official GraphQL Reward Seat Finder endpoint.
- The server warms an HTTP cookie session from Virgin pages before making GraphQL requests, fetches a rolling 12-month window, and keeps route results in memory for five minutes.
- City codes such as LON are expanded to airport pairs because Virgin's API rejects some city-group codes directly. Unsupported airport pairs are skipped; results identify the actual airports.
- No Virgin login, password, cookie, or API secret is stored in this repository.
- Run with `python3 server.py`, then open `http://127.0.0.1:8767/app.html`.

## Known limits and verification notes

- GitHub stores the source; it does not host/run the Python server. Another developer needs Python 3.9+ and must run it locally (or deploy a separate backend).
- Five-minute cache is in-memory and resets when the server restarts. Persistent price history and cross-user accounts are not implemented.
- Automatic refresh occurs only while the results view is open in a running browser; it is not a hosted background job.
- Virgin controls route coverage, inventory, and booking-window availability. Search prices and cash totals can change and must be confirmed before booking.
- A live LON–ICN request previously returned a 12-month response with no month errors (Dec 2026 session). Treat this as a dated integration check, not a guarantee of future availability.
- Voucher edge cases, near-date switching, round-trip estimates, and the newest city-airport filters should be reviewed and tested before presenting them as booking-grade totals.

## Suggested next work

1. Clone the repository and run the local app against Virgin's current search responses.
2. Verify flexible and specific-date searches, one-way/round-trip, LON expansion, cash amounts, and Saver flags.
3. Validate voucher rules and nearest eligible date selection against current Virgin terms; add meaningful tests for the calculations and unsupported/missing data states.
4. Decide whether to keep the app local-only or deploy a backend. Do not put Virgin account credentials in browser code or the public repository.
5. Add persistent price history only after defining retention, schedule, and data freshness behavior.
