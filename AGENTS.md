# eEdutran website rules

## Mandatory Learning Hub article cards (owner-approved 21 December 2026)

Every new or updated Learning Hub article must have its listing presented in the same blue-gradient featured-article card as the original "Beyond Past Papers: Why Understanding Concepts Must Come First" on `blog/gcse-special.html`. No plain bullet-list article listings or materially different card designs.

- Place a separate card in the relevant Learning Hub corner(s), before the back-to-Learning-Hub link; display additional article listings on the main Learning Hub and service pages with the same card.
- Reuse `<div class="corner-article">` and the shared styles in `premium.css`: pale blue/green gradient, orange left border, rounded corners, shadow, original type and spacing. The card contains the Featured article label, accurate article title, a short description, and a working Read the article ↗ link. Use a descriptive aria-label on the link.
- Outside a corner content section, enclose cards in `<div class="article-card-list">` to retain the same centred width. Ordinary contextual links inside articles and navigation links to corners can remain inline.
- Preserve original article URLs, canonical tags, sitemap and SEO metadata when changing listing appearance; do not duplicate article pages. Use an updated stylesheet version on changed listing pages if CSS changes.
- Before merging an article addition or update, verify each article has a card in its relevant corner, that article-listing links resolve, and that cards match the reference on desktop and mobile. Run `python3 scripts/check-learning-hub-cards.py`. Log source and live verification separately in both SEO trackers. Do not claim live verification before confirming actual production.


## Whole-card navigation (owner-approved 21 December 2026)

Every navigation card with one destination must be clickable throughout its visible area, not only on its text link. Prefer native anchor cards. Keep the required blue article markup and shared full-card CSS; for single-destination `div.focus-card`, add `data-card-link` to stretch its existing link. Article CTA cards use the same shared behavior. Keep informational cards and cards containing multiple genuinely different destinations non-clickable as a whole, with each link independently usable. Preserve keyboard focus, URLs, link text, and the original card design. Check desktop and touch sizes.


## Blog navigation (owner-approved 21 December 2026)

Every content and service page must provide a visible top-panel link to the Learning Hub (`blog.html`), labelled Blog on main site pages and Learning Hub on article/corner pages. Do not duplicate the current Learning Hub link on its own landing page. Keep original relative paths, responsive header behavior and existing navigation controls.
