# Phase 5–6 print and application specifications

## Print conversions

Values below are press-ready starting points; RGB proofs must be matched on the actual substrate and press.

| Brand | RGB | Approximate CMYK | Nearest Pantone reference |
|---|---|---|---|
| Royal Blue | 27 83 141 | 81 41 0 45 | Approx. Pantone 7691 C |
| Vermilion Orange | 230 81 36 | 0 65 84 10 | Approx. Pantone 171 C |
| Navy | 17 52 89 | 81 42 0 65 | Approx. Pantone 296 C |
| Soft | 244 247 250 | 2 1 0 2 | Approx. Pantone 663 C |
| White | 255 255 255 | 0 0 0 0 | White stock |

Always obtain printer-side proof approval. “Nearest Pantone” is a conversion reference, not a guaranteed physical match.

## Stationery

- Business card: 90×55mm trim, 3mm bleed.
- Letterhead: A4 210×297mm trim, 3mm bleed.
- DL envelope: 110×220mm trim, 3mm bleed.
- Invoice, quotation, receipt and service-request slip: A4 letterhead grid or destination-specific thermal size; include date/number, party, category, scope, amount/tax, terms and signature.
- CR80 ID: 85.60×53.98mm.

## Physical branding

- Flex/banner: prioritize viewing distance and a 1:3–1:6 wordmark-to-height relationship.
- 3D signboard: blue face, navy depth/shadow, one orange node; no gradients.
- Bike/vehicle: wordmark on both sides, 5–10% orange, short copy at 4m readability.
- Uniform/lanyard/bag: navy/blue base, white/soft embroidery or print, orange node.
- Sticker/packaging: clear space, die-cut-safe mark, QR quiet zone.

## Digital applications

- Social: Facebook 820×312 cover, LinkedIn 1128×191, YouTube 2560×1440, X 1500×500.
- Post: 1080×1080 SVG in `public/brand/post-template.svg`.
- Story: 1080×1920 SVG in `public/brand/story-template.svg`.
- OG: 1200×630 SVG in `public/brand/og-sulavs.svg`.
- Email: `public/brand/email-template.html`.
- Loading, 404 and empty states: reusable React components in `components/brand/BrandStates.tsx` and `app/not-found.tsx`.
