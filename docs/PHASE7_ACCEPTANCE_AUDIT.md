# Phase 7: Final launch/QA acceptance audit

This phase is treated as launch QA because the master prompt has execution Phases 1–5, while the remaining corporate branding section is labeled Phase 5–6. No separate “Phase 7” is defined in the prompt.

## Pass criteria

- Master routes exist: `/`, `/insurance`, `/govt-services`, `/real-estate`, `/travel-visa`, `/home-care`, `/nri-services`, `/tech-it`, `/brand`, `/brand/templates`.
- The root domain stays on the SulavS hub; `/` is not redirected to Learn.
- Learn deep routes 301 to `learn.sulavs.com.np`; legacy agency/exam hosts 301 to Learn’s `/agency` and `/exam` paths.
- Learn With Sulav users, profiles, subscriptions and exam passes use the same Supabase project and are not migrated/deleted.
- Shared auth cookie rollout is limited to HTTPS parent-domain production and is accompanied by Supabase redirect allowlist verification.
- Bilingual interface copy is available for the implemented hub, request flow, brand guidance and route templates.
- Request submissions validate Nepali mobile numbers and are restricted to server-side insertion.
- Sitemap and robots are deployed with canonical master-domain URLs.
- Organization and LocalBusiness JSON-LD are present without invented address/registration facts.
- No logo gradients; orange is not used for small body copy.
- Press exports require substrate/printer proof; RGB previews are not represented as guaranteed CMYK/Pantone matches.

## Launch checks

1. DNS and Vercel domains resolve for root, `www`, `learn`, temporary legacy hosts and future `agent`/`portal`.
2. HTTPS and HSTS policy are healthy; mixed-content requests are absent.
3. Supabase Auth redirect URLs and parent-domain cookie behavior are verified in a staging user session.
4. Existing agency/exam accounts can sign in after migration; do not delete or rotate user data.
5. Request API rejects invalid payloads and accepts a valid Nepali mobile request.
6. Search index, sitemap, canonical tags and social OG assets are crawlable.
7. Mobile smoke test covers NE/EN toggle, search, 14-category open/filter, modal, request form and flagship link.
8. Build and route checks pass; deployment target is confirmed before DNS cutover.
