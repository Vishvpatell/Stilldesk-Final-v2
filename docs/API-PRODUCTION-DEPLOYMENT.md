# Stilldesk API deployment checklist

This guide deploys the existing `apps/api` service separately from the Next.js website. The website remains on Vercel. The API needs a public HTTPS URL.

## 1. Accounts and credentials

You need:
- A MongoDB Atlas database and its connection string.
- A Resend account, an API key, and a verified sender domain/address.
- A Node.js hosting service for the Express API (for example, Render).

Do not put database credentials, Resend keys, or the token secret in the website's `NEXT_PUBLIC_*` variables. Do not commit any real `.env` file.

## 2. Deploy the API

Create a new **Web Service** from this GitHub repository.

Use these settings:
- Root directory: `apps/api`
- Runtime: Node
- Build command: `npm install && npm run build`
- Start command: `npm run start`
- Health-check path: `/health`

The API package has a `postinstall` script that generates the Prisma client. Its build script runs TypeScript compilation to `dist`.

After creating the service, copy its public HTTPS origin (for example, `https://your-api-host.example`). Do not include a trailing slash.

## 3. Set API environment variables

Set these on the API hosting service, not in Vercel:

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Use the port supplied by the host; the app defaults to 4000 if omitted |
| `SITE_URL` | `https://stilldesk-final-v2.vercel.app` (or the actual production website origin) |
| `API_URL` | The API's public HTTPS origin from step 2 |
| `CORS_ORIGINS` | The exact website origin, e.g. `https://stilldesk-final-v2.vercel.app`; no path and no trailing slash |
| `DATABASE_URL` | MongoDB Atlas connection string for the Stilldesk database |
| `TOKEN_SECRET` | A random secret of at least 32 characters |
| `TRUST_PROXY` | `1` when the host places one trusted proxy in front of the service; otherwise follow that host's proxy guidance |
| `EMAIL_MODE` | `resend` |
| `RESEND_API_KEY` | Resend API key |
| `EMAIL_FROM` | A sender address on a domain verified in Resend |
| `EMAIL_REPLY_TO` | Optional reply-to address |
| `SUPPORT_EMAIL` | Optional address for feedback notifications |
| `EARLY_BIRD_OFFER` | Optional; leave unset unless the offer wording is approved |
| `EMAIL_POSTAL_ADDRESS` | Set the real postal address if required by the email content/compliance setup |

Generate a token secret locally with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Keep the output private. Never paste it into chat or commit it to GitHub.

The exact `SITE_URL` and `CORS_ORIGINS` must match the public production website origin. If you use a custom domain, use that domain consistently. If you use more than one trusted website origin, list the origins comma-separated.

## 4. Prepare the MongoDB database

1. Create a MongoDB Atlas cluster and database user.
2. Configure Atlas network access for the API host. Prefer the host's documented outbound IP ranges or private networking; do not leave the database open to the whole internet unless you knowingly accept that risk.
3. Put the connection string in the API host's `DATABASE_URL`.
4. Run the Prisma schema push once, from the API service's shell:

```bash
npm run db:push
```

This uses the schema in `prisma/schema.prisma`. Back up any existing production database before applying schema changes.

## 5. Connect Vercel to the API

In the Vercel project settings, add these **Production** environment variables:

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_API_URL` | The API public HTTPS origin, no trailing slash |
| `NEXT_PUBLIC_SITE_URL` | The public website origin, e.g. `https://stilldesk-final-v2.vercel.app` |

Redeploy the Vercel production deployment after changing environment variables. Preview deployments need their own deliberate configuration; do not automatically allow every preview origin in API CORS.

## 6. Verify before announcing the waitlist

1. Open `https://YOUR-API-ORIGIN/health`. Confirm it reports `"database":"up"` and `"email":"configured"`.
2. Open the live website and submit a test sign-up using an email address you control.
3. Confirm the API accepts the request and Resend delivers the confirmation email.
4. Open the confirmation link and verify the confirmation flow completes.
5. Submit the same email again and verify it does not create a duplicate entry or send repeated messages inside the resend cooldown.
6. Check the database for the entry. Do not use a real visitor's details for testing without permission.

A successful `/health` response alone does not prove email delivery or the full confirmation flow. Do not announce the waitlist as working until the end-to-end test succeeds.

## 7. Important limitation

The code change in this branch records when Resend successfully accepts a confirmation email. It fixes the previous cooldown behavior that inferred a successful send from the token expiry time. It does not replace the need for live testing against your own Atlas and Resend accounts.

For local development, the repository README and `apps/api/.env.example` remain the source of truth. `EMAIL_MODE=console` is development-only and does not send real email.
