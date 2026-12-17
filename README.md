# Signport website

Static site for Signport (Print · Sign · Design), F3/30-34 Berwick Road, Campbellfield VIC 3061.
Built by Lumen adl. No build step: `index.html`, `styles.css`, `main.js`, images in `img/`, self-hosted fonts in `fonts/`.

Preview locally: `python3 -m http.server 8000`, then open http://localhost:8000.

## To do before launch
- **Quote form:** it opens a pre-filled email to info@signport.com.au. To send straight to an inbox or CRM,
  add `data-endpoint="https://…"` to `#quote-form` (it POSTs JSON and only shows "thanks" on a 2xx).
- **Photos:** `img/strip/` holds the Facebook thumbnails (206 px). Swap in full-size originals when Signport sends them.
- **Facts to confirm with Signport:** that they print and fit in-house, opening hours, Instagram handle,
  Google rating/reviews, years in business, materials and warranty. None of these are on the site yet; add them only once confirmed.
- **Client names** appear in the photos (their vehicles and signs). Signport already posts these publicly on Facebook.
- `img/src/` holds the original photos and is kept off the live site by `.vercelignore`.
