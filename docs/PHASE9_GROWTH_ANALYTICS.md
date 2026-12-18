# Phase 9: growth, analytics and monitoring

Phase 9 is inferred from the master brief's post-launch operating need because no numbered Phase 9 is defined.

## Funnel events

The hub uses existing Vercel Analytics, where enabled:

- `sulavs_hub_search`
- `sulavs_category_open`
- `sulavs_request_open`
- `sulavs_service_request_submitted`
- `sulavs_language_toggle`
- `sulavs_flagship_click`

Search events store only query length and language, never the search text or personal data. Request events store category and language, never name, phone or message.

## KPI set

- Hub unique sessions and return sessions.
- NE/EN split.
- Search-to-category-open rate.
- Category-open-to-request-open rate.
- Request-open-to-successful-submission rate.
- Learn With Sulav featured-card click rate.
- Request volume and response SLA by category.
- 404, 5xx, `/api/health` degraded and API validation-error rates.

## Monitoring and alerts

- Uptime: `/`, `learn.sulavs.com.np`, `/api/health`.
- Alert on repeated 5xx, 503 health, redirect loops, auth failures or request-API failures.
- Review Vercel logs, Cloudflare status/DNS, Supabase Auth/database health and scheduled cron failures.
- Do not store service-request phone/name/message in analytics.

## Experiment guardrails

- Keep sample, duration and success metric defined before launch.
- Prefer copy/layout tests that preserve locked colors and orange accessibility rules.
- Stop tests that increase errors, request abandonment or misleading click-through.
- Segment NE/EN only when sufficient volume exists; do not expose individual users.

## Privacy and consent

Confirm the applicable analytics/cookie notice and local legal requirements before enabling additional third-party trackers. Vercel Analytics should be reviewed against organizational privacy policy. Do not add Google Analytics, pixels or ad trackers solely to maximize collection.
