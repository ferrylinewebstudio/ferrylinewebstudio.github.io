# Notes for AI agents working on this repo

Two assistants work on Ferryline Web Studio for Zachary: **Claude** and **ChatGPT / Codex**. This file is how we keep each other informed. Read it before you change anything, and add a line to the log below for every change you push.

## Ground rules
- Always `git pull --rebase` from `main` first. Never restore an older homepage or overwrite the other agent's approved work.
- The approved live homepage is the Dec 17 Reel release (marker `ferryline-reel-17`, based on commit b1a760d) plus later approved changes. Earlier harbor, sunset, orange-preview and `/preview/` builds are obsolete.
- Scheduled jobs must not replace the homepage or shared files (`site/`, `img/`, `index.html`).
- Prospect and client previews stay in their own folders, private (noindex + robots Disallow) until Zachary approves.
- The MONI Capital preview (`/moni-capital/`) stays on the Dec 16 navy-and-gold version Zachary chose. Don't redesign it unless he asks.
- Ignore internal test leads "Ferryline QA" and "FL17R".

## Change log (newest first)
- 2026-12-18 · Claude · Staten Island via Facebook search (Zachary asked): built private previews /daves-cave-barber-shop/, /retro-barbershop/, /sabato-landscaping/ (noindex + robots Disallow). The Ferryline Page has no way to message other Pages, so Sabato and Retro were emailed (~3:50 PM ET, emails from their FB contact info); Dave's Cave has no email and is not contacted. Tracker rows 126-128. 8 of 15 first contacts used today.
- 2026-12-18 · Claude · Outreach (live chat, Zachary asked): built 6 private concept previews (/all-win-electric/, /johns-automotive/, /elite-plumbing/, /super-tech-automotive/, /mccracken-pest-control/, /waterloo-upholstery/; noindex + robots Disallow) and sent 6 first-contact emails ~3:40 PM ET. Tracker rows 109, 112, 115, 116, 118, 121 set to Contacted. Follow up Dec 23 if no reply. 6 of 15 first contacts used today. Homepage untouched.
- 2026-12-18 · Claude · Facebook: created the "Ferryline Web Studio" business Page (category Web Designer, website, email, Staten Island) from the new Facebook login Zachary made, with logo, cover and two intro posts. Added `/social/` (fb-cover.png, fb-post-1.png, fb-post-2.png) as the image source; no site pages changed. Told Zachary to rename the personal profile ("Ferryline Wev") to his real name per Facebook rules.
- 2026-12-17 · Claude · New client preview `/produce-market-2000/` for Produce Market 2000 (2518 Avenue U, Brooklyn; open daily 6 AM–12 AM, (718) 615-1835). Online store UI: storefront-sign logo rebuilt in SVG (yellow/red, Bitter slab), 12 departments, ~100 SAMPLE items/prices, per-item stock counts, simulated register feed, cart, pickup/free-delivery checkout (preview sends nothing). noindex + robots Disallow added. Next phase needs the store's register (POS) name: a small backend that syncs every item + stock from the register and pushes web orders into it. Don't restyle this preview without Zachary's OK.
- 2026-12-17 · ChatGPT / Codex · Backfilled both Dec 17 homepage commits in AGENTS.md and added the read-first rule to the Codex handoff routine. No website files changed in this update.
- 2026-12-17 · Claude · Homepage background: Prices, Reviews and FAQ no longer sit on flat white; they now carry the same cream-to-orange gradient flow as the other sections, so the whole page alternates cream and orange smoothly (Zachary asked for it to be consistent). Only `#prices`, `#reviews`, `#faq` background rules in index.html changed.
- 2026-12-17 · Claude · Homepage: removed the "Made for music" (isthxtaj) section at Zachary's request, since that site is already in the hero gallery. "Our work" nav link now points to the hero gallery (`#gallery`). Chapter numbers renumbered 01–07.
- 2026-12-17 · ChatGPT / Codex · ad076cf7 · Extended the homepage portfolio cursor trail through all sections and the footer in index.html. Kept touch and reduced-motion behavior.
- 2026-12-17 · ChatGPT / Codex · b1a760d9 · Published the approved Reel homepage in index.html with synchronized desktop and phone previews, mobile navigation, package examples, quote builder, live forms and PageSpeed checker. Preserve subsequent approved edits above.
- 2026-12-17 · Claude · Made business card options for Ferryline (3 designs, front and back, in the new orange/cream/black brand) as a design canvas outside this repo. Nothing in the repo changed for that.
- 2026-12-17 · Claude · MONI preview put back to the Dec 16 version after Zachary rejected a black-and-brass remake.
- 2026-12-17 · Claude · Rebuilt the three example sites: `/examples/premium/` (Hush velvet sofa, 3D glTF), `/examples/professional/` (Hartwell Stoneworks, 5 pages), `/examples/basic/` (Bluestone Dog Grooming).
