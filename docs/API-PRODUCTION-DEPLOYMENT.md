# Stilldesk API deployment checklist (Vercel)

The website and API can be deployed as two Vercel projects from this monorepo. The API project uses the existing Express application in `apps/api`; Vercel runs it as a serverless Function. This avoids a separate always-on server.

> **Plan restriction:** Vercel Hobby is for personal, non-commercial use only. If Stilldesk is being operated as a commercial product or for financial gain, use a host/plan whose terms permit that use. Do not assume the free Hobby plan is suitable for a commercial launch.

## 1. Accounts and credentials

You need:
- A MongoDB Atlas database and a database-user password.
- A Vercel account.
- A Resend account, an API key, and a verified sender domain/address before real waitlist emails can be sent.

Never put database credentials, Resend keys, or the token secret in `NEXT_PUBLIC_*` variables or GitHub. Do not commit any real `.env` file.

## 2. Create a separate Vercel API project

1. In Vercel, choose **Add New → Project** and import `Vishvpatell/Stilldesk-Final-v2`.
2. Choose the branch containing the API changes. While this pull request is open, that is `fix/waitlist-email-reliability`; after it is merged, use `main`.
3. Set **Root Directory** to `apps/api`.
4. Let Vercel detect the Express application. If it asks for a framework, choose **Express** (or **Other** if Express is not offered).
5. Leave the output directory unset. The API entry point is `src/index.ts`, which exports the Express app for Vercel and starts a local listener only outside Vercel.
6. Deploy. Copy the stable production domain Vercel assigns to this API project.

The API package's `postinstall` generates Prisma Client. Its `build` script also type-checks and compiles the source. The health endpoint is `/health`.

## 3. Set API environment variables

In the API Vercel project, open **Settings → Environment Variables** and add:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `SITE_URL` | `https://stilldesk-final-v2.vercel.app` (or the actual production website origin) |
| `API_URL` | The API project's stable production HTTPS domain, without a trailing slash |
| `CORS_ORIGINS` | The exact website origin, e.g. `https://stilldesk-final-v2.vercel.app`; no path or trailing slash |
| `DATABASE_URL` | MongoDB Atlas connection string for the Stilldesk database |
| `TOKEN_SECRET` | A random secret of at least 32 characters |
| `TRUST_PROXY` | `1` |
| `EMAIL_MODE` | `resend` |
| `RESEND_API_KEY` | Resend API key (required before sign-ups can send confirmation email) |
| `EMAIL_FROM` | Sender address on a domain verified in Resend |

Optional variables: `EMAIL_REPLY_TO`, `SUPPORT_EMAIL`, `EARLY_BIRD_OFFER`, and `EMAIL_POSTAL_ADDRESS`. Leave the offer unset unless its wording is approved. Do not invent a postal address.

Generate a token secret locally with:

```bash
openssl rand -base64 48
```

Keep the output private. Never paste it into chat or commit it to GitHub.

The exact `SITE_URL` and `CORS_ORIGINS` must match the public production website origin. If a custom website domain is added later, update these values consistently.

## 4. Configure MongoDB Atlas network access

Vercel Functions do not provide a single fixed outbound IP on the Hobby plan. For a basic Atlas connection, Atlas may require allowing connections from `0.0.0.0/0` (all IP addresses). This broadens network reachability; it is not as restrictive as an IP allowlist. Use a unique, strong database-user password with only the minimum database permissions, keep it secret, and review Atlas network access regularly. If you require fixed-IP allowlisting, choose a hosting/plan option that provides static egress IPs.

## 5. Apply the MongoDB schema once

From `apps/api` on a trusted local machine with the production `DATABASE_URL` set privately, run:

```bash
npm ci
npm run db:push
```

This applies the Prisma schema and unique/index constraints to MongoDB. Do not run schema push automatically on every deployment. Back up any existing production database before schema changes.

## 6. Connect the website to the API

In the existing **website** Vercel project, add these Production environment variables:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | The API project's stable HTTPS domain, no trailing slash |
| `NEXT_PUBLIC_SITE_URL` | The public website origin, e.g. `https://stilldesk-final-v2.vercel.app` |

Redeploy the website after changing environment variables. Do not put any secret in a `NEXT_PUBLIC_*` variable.

## 7. Verify before announcing the waitlist

1. Open `https://YOUR-API-DOMAIN/health`. Confirm it reports `"database":"up"` and `"email":"configured"`.
2. Submit a test sign-up on the live website using an email address you control.
3. Confirm Resend delivers the confirmation email.
4. Open the confirmation link and verify the confirmation flow completes.
5. Submit the same email again and verify it does not create a duplicate entry or send repeated messages inside the resend cooldown.
6. Check the database for the entry. Do not use a real visitor's details for testing without permission.

A successful `/health` response alone does not prove email delivery or the full confirmation flow. Do not announce the waitlist as working until the end-to-end test succeeds.

## 8. Serverless considerations

The API's current rate limiter stores counters in process memory. On a serverless platform, separate instances do not share those counters, so the limit is best-effort rather than a global per-user limit. Before a public/high-traffic launch, move rate-limit state to a shared store. The Prisma client is reused within each warm function instance; monitor Atlas connections if traffic grows.

For local development, the repository README and `apps/api/.env.example` remain the source of truth. `EMAIL_MODE=console` is development-only and does not send real email.
