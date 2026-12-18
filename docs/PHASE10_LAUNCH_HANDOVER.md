# Phase 10: launch governance and handover

Phase 10 is inferred as final ownership and handover because no numbered Phase 10 is defined in the master brief.

## Release owners

- Brand/product: approve locked copy, logo use and orange accessibility.
- Engineering: Vercel project, middleware, build and rollback.
- Supabase: project, Auth redirect URLs, RLS, migrations and service-role secret.
- DNS/email: Cloudflare DNS records and `info@`, `support@`, `learn@` routing.
- Support: request SLA, escalation and WhatsApp playbook.
- Analytics/privacy: approved events and third-party tracker policy.

## Sign-off

- [ ] Production build passes.
- [ ] Required public environment variables are configured.
- [ ] Server service-role key is configured outside source/chat and production preflight passes.
- [ ] Vercel domains are assigned and HTTPS is healthy.
- [ ] Cloudflare DNS and email routing are verified.
- [ ] Supabase Auth redirect URLs allow required hosts.
- [ ] Existing Learn With Sulav users can sign in.
- [ ] Agency subscriptions and exam passes are unchanged and accessible.
- [ ] Root, Learn, legacy redirect and SEO route smoke tests pass.
- [ ] Health, 404, loading and request API states are verified.
- [ ] Rollback owner and rollback start time are recorded.

## Release record

Record deployment URL, commit SHA, operator, date/time, environment and verified domains. Do not store secrets or personal request payloads in release records.

## Rollback triggers

- Auth failure for existing users.
- Redirect loops or Learn With Sulav route loss.
- Repeated 5xx or degraded health.
- Supabase migration/RLS prevents legitimate access.
- DNS/SSL outage.

Rollback deployment/DNS first; do not delete or rewrite Supabase users, subscriptions or exam-pass records to fix routing.
