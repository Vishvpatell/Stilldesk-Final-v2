# Stilldesk API deployment checklist (Netlify)

The existing Next.js website stays on Vercel. This guide deploys the Express waitlist API as a Netlify Function, with MongoDB Atlas as the database and Resend for email.

Netlify's Free plan currently permits commercial projects, has a hard limit of 300 credits per month, and does not automatically charge for exceeding the Free plan limit. Review the current plan terms and usage before launch.

## 1. Accounts and credentials

You need:
- A MongoDB Atlas cluster and database user.
- A Netlify account.
- A Resend account, an API key, and a verified sender domain/address before real waitlist emails can be sent.

Never put database credentials, Resend keys, or the token secret in `NEXT_PUBLIC_*` variables or GitHub. Do not commit any real `.env` file.

## 2. Create the API site on Netlify

1. Open Netlify and choose **Add new project → Import an existing project**.
2. Connect GitHub and select `Vishvpatell/Stilldesk-Final-v2`.
3. Select the branch `fix/waitlist-email-reliability` while the pull request is open. After the pull request is merged, use `main`.
4. Set the **Base directory** to `apps/api`.
5. Netlify reads `netlify.toml` from that base directory. It sets the build command, functions directory, Prisma engine inclusion, and rewrites for `/health`, `/v1/*`, and `/feedback`.
6. Deploy the site. Copy the site's stable HTTPS domain.

The API is an Express app wrapped as a Netlify Function. It does not need a persistent Node server.

## 3. Set API environment variables in Netlify

Open **Site configuration → Environment variables** and add these for Production:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `SITE_URL` | `https://stilldesk-final-v2.vercel.app` (or the actual production website origin) |
| `API_URL` | The Netlify API site's stable HTTPS domain, without a trailing slash |
| `CORS_ORIGINS` | The exact website origin, e.g. `https://stilldesk-final-v2.vercel.app`; no path or trailing slash |
| `DATABASE_URL` | MongoDB Atlas connection string for the Stilldesk database |
| `TOKEN_SECRET` | A random secret of at least 32 characters |
| `TRUST_PROXY` | `1` |
| `EMAIL_MODE` | `resend` |
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | Sender address on a domain verified in Resend |

Optional variables: `EMAIL_REPLY_TO`, `SUPPORT_EMAIL`, `EARLY_BIRD_OFFER`, and `EMAIL_POSTAL_ADDRESS`. Leave the offer unset unless its wording is approved. Do not invent a postal address.

Generate a token secret locally with:

```bash
openssl rand -base64 48
```

Keep the output private. Never paste it into chat or commit it to GitHub.

The exact `SITE_URL` and `CORS_ORIGINS` must match the public production website origin. If a custom website domain is added later, update these values consistently.

## 4. Configure MongoDB Atlas network access

Netlify Functions do not provide a single fixed outbound IP for the Free plan. Atlas IP access lists therefore cannot be restricted to one stable Netlify IP on this setup. If using Atlas IP access list, `0.0.0.0/0` allows connections from any IP and broadens network reachability. This is a trade-off, not a least-privilege network configuration. Use a unique, strong database-user password with only the minimum database permissions, keep it secret, and review Atlas network access regularly. If fixed-IP allowlisting is a hard security requirement, choose a host/plan that provides static egress IPs.

## 5. Apply the MongoDB schema once

From `apps/api` on a trusted local machine with the production `DATABASE_URL` set privately, run:

```bash
npm ci
npm run db:push
```

This applies the Prisma schema and unique/index constraints to MongoDB. Do not run schema push automatically on every deployment. Back up any existing production database before schema changes.

The Prisma generator includes the Netlify-compatible Linux query-engine target. The Netlify configuration includes the generated Prisma Client files in the function bundle.

## 6. Connect the website to the API

In the existing **Stilldesk website** Vercel project, open **Settings → Environment Variables** and add these for Production:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | The Netlify API site's stable HTTPS domain, no trailing slash |
| `NEXT_PUBLIC_SITE_URL` | The public website origin, e.g. `https://stilldesk-final-v2.vercel.app` |

Redeploy the website after changing environment variables. Do not put any secret in a `NEXT_PUBLIC_*` variable.

## 7. Configure Resend

1. Create a Resend account.
2. Add and verify a domain you control (or use an eligible verified sender address for testing).
3. Create an API key.
4. Add `RESEND_API_KEY` and `EMAIL_FROM` to the Netlify API site's environment variables.
5. Redeploy the API site after saving the variables.

Do not use an address on a domain you do not control.

## 8. Verify before announcing the waitlist

1. Open `https://YOUR-NETLIFY-API-DOMAIN/health`. Confirm it reports `"database":"up"` and `"email":"configured"`.
2. Submit a test sign-up on the live website using an email address you control.
3. Confirm Resend delivers the confirmation email.
4. Open the confirmation link and verify the confirmation flow completes.
5. Submit the same email again and verify it does not create a duplicate entry or send repeated messages inside the resend cooldown.
6. Check the database for the entry. Do not use a real visitor's details for testing without permission.

A successful `/health` response alone does not prove email delivery or the full confirmation flow. Do not announce the waitlist as working until the end-to-end test succeeds.

## 9. Serverless considerations

The API's current rate limiter stores counters in process memory. On a serverless platform, separate instances do not share those counters, so the limit is best-effort rather than a global per-user limit. Before a public/high-traffic launch, move rate-limit state to a shared store. The Prisma Client is reused within each warm function instance; monitor Atlas connections if traffic grows.

For local development, the repository README and `apps/api/.env.example` remain the source of truth. `EMAIL_MODE=console` is development-only and does not send real email.
