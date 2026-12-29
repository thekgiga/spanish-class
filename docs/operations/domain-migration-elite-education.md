# Domain migration: casovispanskog.rs → elite-education.rs

**Goal:** serve the production site at `https://elite-education.rs`, send mail as
`noreply@elite-education.rs`, and receive mail at `info@elite-education.rs`.
The old domain keeps working in parallel until it expires on **2027-01-21**,
then it is dropped (no redirect; decision 2026-12-29).

**Total time:** ~2–3 h of hands-on work, plus waiting for nameserver propagation
(minutes to a few hours). Do Phases 1–5 first; Phase 6+ needs Cloudflare to be **Active**.

> ⚠️ **Use your phone or home network for every check.** The corporate network
> sinkholes `elite-education.rs` (newly registered domain → Palo Alto block),
> so from the work laptop on the office network/VPN the domain looks broken
> even when it works.

---

## Phase 0 — Before you start (10 min)

Have these open/ready:

- [ ] Cloudflare dashboard (zone `elite-education.rs` already created, Free plan)
- [ ] Registrar panel: United Internet / unlimited.rs (owner of both domains)
- [ ] Resend dashboard (resend.com)
- [ ] GitHub repo → Settings (admin rights)
- [ ] SSH access to the production VM (`ssh <user>@<vm-ip>`)
- [ ] **Server IP**: Cloudflare → `casovispanskog.rs` → DNS → value of the `A` record
      (or Hetzner Cloud console → server → Public IPv4). Write it here: `______________`

---

## Phase 1 — Ship the repo changes (laptop, 15 min)

The domain changes are already in the working tree on `redesign-homepage`, but
mixed with uncommitted redesign work. Ship them separately to `main`:

```bash
cd ~/Projects/spanish-class
FILES=(caddy/Caddyfile docker-compose.yml
  config/templates/.env.prod.template config/templates/.env.dev.template
  config/templates/.env.host.prod.template config/templates/.env.host.staging.template
  .github/workflows/frontend-ci.yml .github/workflows/lighthouse-ci.yml
  packages/backend/src/services/email.ts packages/backend/emails/templates/BookingRejection.tsx
  packages/frontend/Dockerfile packages/frontend/README.md packages/frontend/.env.dev
  packages/frontend/public/robots.txt packages/frontend/public/sitemap.xml
  packages/frontend/src/components/layout/Footer.tsx
  packages/frontend/src/components/shared/SEOMeta.tsx packages/frontend/src/lib/seo.ts
  packages/frontend/index.html
  packages/frontend/public/icons/icon-192.png packages/frontend/public/icons/icon-512.png)

git diff --binary -- "${FILES[@]}" > /tmp/domain.patch

git worktree add ../spanish-class-domain -b chore/domain-elite-education main
cp docs/operations/domain-migration-elite-education.md ../spanish-class-domain/docs/operations/
cd ../spanish-class-domain
git apply --3way /tmp/domain.patch
git add -A
git status            # review: only the files above
git commit -m "chore(domain): move production to elite-education.rs"
git push -u origin chore/domain-elite-education
```

- [ ] Open a PR → merge into `main` once CI is green.
- [ ] Clean up: `cd ../spanish-class && git worktree remove ../spanish-class-domain`

What the changes do: new domain in env templates (incl. explicit `CORS_ALLOWED_ORIGINS`),
new sender/contact addresses, canonical/OG URLs, robots + sitemap, footer mailto,
booking-rejection email link, CI build URL; real PWA icons and removal of an unused
hero preload. Calendar-invite UIDs (`@spanishclass.com` in `ics.ts`) are intentionally
unchanged so existing invites still update/cancel correctly.

> Merging to `main` auto-deploys to **staging** only. Production changes nothing until Phase 7.
> If you have no staging server, that job fails. That is harmless.

---

## Phase 2 — Cloudflare DNS + activation (20 min + waiting)

You are on *Review your DNS records* (0 records). Click **Add record**:

| Type | Name | Content | Proxy | TTL |
|---|---|---|---|---|
| `A` | `@` | server IP from Phase 0 | **DNS only (grey)**, switched to orange in Phase 8 | Auto |
| `CNAME` | `www` | `elite-education.rs` | **Proxied (orange)** | Auto |

Ignore the MX/SPF/DMARC banners for now (Phase 4 adds them). Click **Continue to activation**.

At the registrar (unlimited.rs panel → domain `elite-education.rs`):

- [ ] If **DNSSEC** is enabled, **disable it first** (otherwise the domain stops resolving).
- [ ] Replace nameservers `dns1/dns2/dns3.unlimited.rs` with the **two Cloudflare nameservers** shown on the activation screen.
- [ ] Back in Cloudflare → **Check nameservers now**.

✅ **Done when:** Cloudflare shows the zone as **Active** (you also get an email), and from your phone/home:
`dig +short NS elite-education.rs` → two `*.ns.cloudflare.com` names.

Phases 3–5 can be done while waiting.

---

## Phase 3 — Cloudflare settings (10 min)

Mirror the old zone:

- [ ] **SSL/TLS → Overview:** encryption mode **Full (strict)**
- [ ] **SSL/TLS → Edge Certificates:** Always Use HTTPS **On**; Minimum TLS **1.2**; Automatic HTTPS Rewrites **On**.
      Leave **HSTS off** until Phase 8.
- [ ] **Security → Bots:** Bot Fight Mode **On**
- [ ] **Security → WAF → Managed rules:** enabled (Free managed ruleset)
- [ ] **Rules → Redirect Rules → Create** ("Redirect from WWW to root" template, or manually):
  - When: Hostname **equals** `www.elite-education.rs`
  - Then: **Dynamic**, expression `concat("https://elite-education.rs", http.request.uri.path)`, status **301**, **Preserve query string** on
- [ ] Optional: copy any rate-limiting/custom WAF rules you created on `casovispanskog.rs` (STARTHERE §12).

---

## Phase 4 — Email (30 min)

### 4a. Receiving: `info@elite-education.rs` → your inbox
- [ ] Cloudflare → **Email → Email Routing → Enable**. Accept the MX + SPF records it adds on the root.
- [ ] Add destination address (your personal inbox) → confirm via the email it sends.
- [ ] Routing rule: `info@elite-education.rs` → that destination.
- [ ] Optional catch-all → same destination.

> Forwarding only receives mail. To also *reply as* info@, you need a real mailbox
> (e.g. a mail plan at unlimited.rs, Zoho, or Google Workspace), which replaces Email Routing's MX.

### 4b. Sending: Resend for `noreply@elite-education.rs`
- [ ] Resend → **Domains → Add domain** → `elite-education.rs`, region **eu-west-1** (same as the old domain).
- [ ] Copy each record Resend shows into Cloudflare DNS, all **DNS only (grey)**:
  - `TXT resend._domainkey`: DKIM key
  - `MX send` → `feedback-smtp.eu-west-1.amazonses.com` (priority 10)
  - `TXT send` → `v=spf1 include:amazonses.com ~all`
- [ ] Add `TXT _dmarc` → `v=DMARC1; p=none; rua=mailto:info@elite-education.rs`
- [ ] Resend → **Verify DNS records**.

✅ **Done when:** Resend shows the domain **Verified**.
**Do not start Phase 6 before this**, or booking/registration emails fail to send.

---

## Phase 5 — GitHub secrets (2 min)

Repo → Settings → Secrets and variables → Actions:

- [ ] `PROD_DOMAIN` = `elite-education.rs`
- [ ] `STAGING_DOMAIN` = `staging.elite-education.rs` (only if you run a staging VM, in which case also add a DNS record for it)

---

## Phase 6 — Server cutover (20 min)

Requires: zone **Active** (Phase 2) and Resend **Verified** (Phase 4).

```bash
ssh <user>@<vm-ip>
cd /srv/spanish-class

# 1. Back up both env files
cp .env .env.bak-$(date +%F)
cp config/prod/.env config/prod/.env.bak-$(date +%F)

# 2. Host-level env
nano .env
#   SITE_ADDRESS="elite-education.rs, casovispanskog.rs"   # both until 2027-01-21
#   VITE_SITE_URL=https://elite-education.rs

# 3. App-level env
nano config/prod/.env
#   FRONTEND_URL="https://elite-education.rs"
#   API_URL="https://elite-education.rs/api"
#   CORS_ALLOWED_ORIGINS="https://elite-education.rs,https://casovispanskog.rs"
#   EMAIL_FROM="Elite Education <noreply@elite-education.rs>"
#   PROFESSOR_EMAIL="info@elite-education.rs"

# 4. Hetzner Cloud Firewall: if ports 80/443 are restricted to Cloudflare IPs,
#    temporarily allow port 80 + 443 from anywhere (Let's Encrypt must reach the VM
#    directly while the A record is grey).

# 5. Apply (recreates caddy/backend/worker with the new env)
docker compose up -d
docker compose logs -f caddy | grep -iE "elite-education|certificate|error"
#   wait for: "certificate obtained successfully" ... "elite-education.rs"   (Ctrl+C to stop)
docker compose logs --tail 30 backend | grep -i cors
#   expect: CORS origins: https://elite-education.rs, https://casovispanskog.rs
```

From your phone/home:
```bash
curl -I https://elite-education.rs/health     # 200, valid cert
curl -I https://casovispanskog.rs/health      # still 200
```

---

## Phase 7 — Production deploy (15 min)

The frontend bakes the site URL in at build time, so it must be rebuilt:

- [ ] GitHub → **Actions → Deploy → Run workflow** → branch `main`, target **production** → approve the gate.
- [ ] Wait for "smoke OK" in the job log (it checks `https://$PROD_DOMAIN/health`).

If the smoke test fails, the job automatically rolls back to the previous image. See *Troubleshooting*.

---

## Phase 8 — Lock it down (10 min)

- [ ] Cloudflare → DNS → `A @` → switch to **Proxied (orange)**.
- [ ] Reload `https://elite-education.rs` from your phone. It must still load (Caddy now has its cert, so Full (strict) works).
- [ ] Hetzner Cloud Firewall: restore 80/443 to **Cloudflare IP ranges only** (https://www.cloudflare.com/ips/).
- [ ] After 1–2 days without problems: Cloudflare → SSL/TLS → Edge Certificates → **HSTS On** (12 months, includeSubDomains).

---

## Phase 9 — Verification checklist (from phone/home, 20 min)

- [ ] `https://elite-education.rs` loads, padlock valid, no console errors
- [ ] `https://www.elite-education.rs/about` → 301 to `https://elite-education.rs/about`
- [ ] `http://elite-education.rs` → redirects to https
- [ ] View page source on `/about`: `<link rel="canonical" href="https://elite-education.rs/about">`
- [ ] `https://elite-education.rs/robots.txt` and `/sitemap.xml` show the new domain
- [ ] Log in as professor and as student (expect to log in again: sessions are per domain)
- [ ] Book a slot as the student → professor notification arrives at **info@** (forwarded)
- [ ] Reject/approve it → student email arrives from **noreply@elite-education.rs**;
      in Gmail "Show original": **SPF pass, DKIM pass, DMARC pass**; links point to elite-education.rs
- [ ] Send an external email to `info@elite-education.rs` → arrives in your inbox
- [ ] Contact page / footer "mailto" opens `info@elite-education.rs`
- [ ] Join a lesson video call (Jitsi) still works
- [ ] Old domain still works: `https://casovispanskog.rs` (until Phase 10b)

---

## Phase 10 — Aftercare

### 10a. Same day
- [ ] UptimeRobot: change the monitor URL to `https://elite-education.rs/health`
- [ ] Google Search Console: add property `elite-education.rs` (DNS TXT verification via Cloudflare) → submit `https://elite-education.rs/sitemap.xml`
- [ ] Sentry (if allowed domains are configured): add `elite-education.rs`
- [ ] Google Business profile / Instagram / Facebook / printed material: update the website link
- [ ] Tell existing students the new address (old links die on 2027-01-21)
- [ ] 🔐 The old cPanel DB password was committed in `config/templates/.env.prod.template` (now removed, still in git history). If that cPanel database still exists, change its password or delete it.

### 10b. Around 2027-01-20 (before the old domain expires)
- [ ] Server: `SITE_ADDRESS=elite-education.rs` and `CORS_ALLOWED_ORIGINS="https://elite-education.rs"` → `docker compose up -d`
- [ ] Resend: remove the `casovispanskog.rs` domain
- [ ] Cloudflare: delete the `casovispanskog.rs` zone (after expiry)
- [ ] Registrar: make sure auto-renew is **off** for casovispanskog.rs and **on** for elite-education.rs (expires 2027-12-08)

---

## Rollback

The old domain keeps working throughout, so a rollback only affects the new one:

```bash
ssh <user>@<vm-ip> && cd /srv/spanish-class
cp .env.bak-<date> .env
cp config/prod/.env.bak-<date> config/prod/.env
docker compose up -d
```
Then set the GitHub secret `PROD_DOMAIN` back to `casovispanskog.rs` and re-run the production deploy.

---

## Troubleshooting

| Symptom | Cause | Fix |
|---|---|---|
| Domain doesn't resolve / "sinkhole" | Testing from the corporate network | Use phone/home network |
| Not resolving after NS change | DNSSEC still on at registrar | Disable DNSSEC at unlimited.rs, wait ~1 h |
| Cloudflare **525/526** | Orange cloud before Caddy got a cert | Set `A @` to grey, check Caddy logs, switch to orange after "certificate obtained" |
| Caddy: "challenge failed"/timeout | Port 80 blocked, or A record proxied | Open 80 from anywhere temporarily; keep A grey until cert issued |
| Redirect loop | SSL mode "Flexible" | Set **Full (strict)** |
| Login/booking fails, console says CORS | `CORS_ALLOWED_ORIGINS` missing the new domain | Fix `config/prod/.env`, `docker compose up -d` |
| No emails sent; backend log mentions domain not verified | Resend domain not verified | Finish Phase 4b |
| Emails land in spam | DKIM/SPF missing or proxied | Resend records must be **DNS only**; check "Show original" |
| Canonical/OG still shows old domain | Frontend not rebuilt | Phase 7 (PROD_DOMAIN secret must be set first) |
| Deploy smoke test fails | `PROD_DOMAIN` set but server not yet serving the new domain | Do Phase 6 before Phase 7 |
