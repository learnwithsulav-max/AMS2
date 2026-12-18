# Phase 3: Domain migration and rollback

## Redirect map

| Previous URL | Destination | Status |
|---|---|---|
| `sulavs.com.np/free-mock` | `learn.sulavs.com.np/free-mock` | 301 |
| `sulavs.com.np/blog/*` | `learn.sulavs.com.np/blog/*` | 301 |
| `sulavs.com.np/privacy` | `learn.sulavs.com.np/privacy` | 301 |
| `sulavs.com.np/terms` | `learn.sulavs.com.np/terms` | 301 |
| `sulavs.com.np/reset-password` | `learn.sulavs.com.np/reset-password` | 301 |
| `sulavs.com.np/agents/*` | `learn.sulavs.com.np/agents/*` | 301 |
| `agency.sulavs.com.np/*` | `learn.sulavs.com.np/agency/*` | 301 |
| `exam.sulavs.com.np/*` | `learn.sulavs.com.np/exam/*` | 301 |
| `sulavs.com.np/` | SulavS master hub (no redirect) | 200 |

The old root `/` cannot redirect to Learn without making the new master hub unreachable. Root `/` is therefore the intentional new master-hub address; all distinguishable legacy Learn deep paths are 301 redirects. Existing Learn routes and shared Supabase data remain available under `learn.sulavs.com.np`.

## Vercel domains

Add these domains to the same Vercel project and assign the production deployment:

- `sulavs.com.np`
- `www.sulavs.com.np`
- `learn.sulavs.com.np`
- `agency.sulavs.com.np` and `exam.sulavs.com.np` temporarily for redirects
- `agent.sulavs.com.np` and `portal.sulavs.com.np` when those applications are deployed

Middleware host routing is authoritative. Preview deployments can use `?site=agency`, `?site=exam`, or `?site=root`.

## Cloudflare DNS

Create DNS records only after confirming the Vercel domain verification instructions:

| Host/name | Type | Target | Proxy |
|---|---|---|---|
| `@` | CNAME or A/AAAA | Vercel-provided target/IP | DNS-only for initial validation, then as policy allows |
| `www` | CNAME | Vercel-provided target | DNS-only for initial validation |
| `learn` | CNAME | Vercel-provided target | DNS-only for initial validation |
| `agency` | CNAME | Vercel-provided target | DNS-only for initial validation |
| `exam` | CNAME | Vercel-provided target | DNS-only for initial validation |

Use Cloudflare's documented Vercel setup rather than guessing apex IPs. Keep Cloudflare proxying disabled until Vercel ownership/SSL is healthy if Vercel asks for it. Configure email routing separately for `info@`, `support@`, and `learn@`; domain/DNS changes do not affect Supabase users or billing tables.

## Shared auth cookie

The SSR, middleware and browser Supabase clients can set a shared parent-domain cookie:

```text
Domain=.sulavs.com.np
Path=/; Secure; SameSite=Lax
```

This is not a login migration: existing Supabase users and refresh tokens remain in the same project. Existing host-local sessions may require one sign-in after the parent-domain cookie is introduced. Supabase Auth redirect URLs must explicitly allow `https://learn.sulavs.com.np/**`, `https://agency.sulavs.com.np/**`, `https://exam.sulavs.com.np/**`, and the master domain.

Set `NEXT_PUBLIC_ROOT_DOMAIN=sulavs.com.np`. Do not set `SUPABASE_SERVICE_ROLE_KEY` in browser/public variables.

## Rollback

1. Remove `learn.sulavs.com.np` from the master-hub production routing or restore the previous middleware in a new deployment.
2. Re-point `learn`, `agency`, and `exam` DNS records to their prior targets if they were separate deployments.
3. Re-enable the prior root-host rewrite and remove temporary legacy-host redirects.
4. Remove or scope the parent-domain cookie rollout and ask affected users to sign in again; do not delete Supabase auth/storage data.
5. Confirm agency subscriptions, exam passes and profiles before/after DNS rollback.
