# Phase 8: deployment and operations readiness

Phase 8 is inferred as deployment/operations because no numbered Phase 8 exists in the master brief.

## Release sequence

1. Run `npm run deployment:preflight` in the deployment environment.
2. Configure Vercel production variables; do not expose `SUPABASE_SERVICE_ROLE_KEY` through `NEXT_PUBLIC_*`.
3. Add/verify Vercel domains: root, `www`, `learn`, temporary `agency`/`exam`, and future `agent`/`portal`.
4. In Cloudflare, use Vercel’s current verification instructions for apex/subdomain records; do not guess apex IPs.
5. Verify Supabase Auth redirect allowlists for root, Learn, legacy and future portal hosts.
6. Deploy to Vercel preview, test `/api/health`, root hub, Learn host, legacy redirects and a staging login.
7. Cut DNS to production only after HTTPS, redirects and auth pass.
8. Monitor health, logs and error rates; roll back DNS/app deployment before data changes if a user-facing regression appears.

## Required production variables

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_ROOT_DOMAIN=sulavs.com.np`

Set `SUPABASE_SERVICE_ROLE_KEY` manually in Vercel Project Settings → Environment Variables for Production and Preview (and Development only if local Vercel development is used). Do not paste it into source, chat, screenshots or public environment-variable lists.

Run `npm run deployment:preflight` for non-production/local readiness checks. Run `npm run deployment:preflight:production` only after production server credentials are configured.

Payment, email and notification variables belong in their owning environments; a missing optional integration must degrade visibly and must not be exposed in public variables.

## Health and rollback

- `/api/health` reports configuration/readiness and Supabase REST reachability without secrets.
- Roll back the Vercel deployment if routing or auth fails.
- Restore prior DNS targets only if the new deployment cannot be used.
- Do not delete or rotate Supabase users, subscriptions or exam passes during DNS rollback.
- Recheck existing accounts after parent-domain cookie rollout; users with host-local sessions may need one sign-in.

## Monitoring

Monitor Vercel build/runtime logs, Cloudflare DNS/edge status, Supabase Auth logs and database health. Configure uptime checks for `/api/health`, root hub and `learn.sulavs.com.np`, alerting on repeated 5xx or degraded status.
