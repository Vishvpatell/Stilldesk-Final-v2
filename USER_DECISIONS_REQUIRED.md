# User Decisions Required Before Launch

Everything below lives in [`apps/web/src/config/site.config.ts`](apps/web/src/config/site.config.ts) (except where noted). Replace each `{{TOKEN}}` with your approved value before running `STRICT_PLACEHOLDERS=1 npm run build:web`.

Do **not** paste secrets (passwords, API keys, database URLs, or tokens) into Git or chat.

---

## 1. Active Placeholders Shown on Built Pages (20 tokens)

These 20 items currently appear as marked bracketed placeholders on `/privacy`, `/terms`, `/data`, or `/faq` (and in `/faq` JSON-LD structured data).

### Contact & Business Identity
| Token | Used in | Why it matters | What you need to provide |
|---|---|---|---|
| `LEGAL_NAME` | Privacy Policy, Terms of Service | Legal operator behind Stilldesk | Your real full name or registered company name |
| `LEGAL_ADDRESS` | Privacy Policy | Required on legal policy pages | Business or operator mailing address |
| `SUPPORT_EMAIL` | FAQ, Terms, Waitlist Thanks, Feedback, Footer | Lets visitors contact you for help | A real email inbox you check (e.g. `support@yourdomain`) |
| `PRIVACY_EMAIL` | Privacy Policy, Data & Privacy, FAQ, Unsubscribe | Handles data export/deletion requests | Same as support or a dedicated privacy inbox |
| `GRIEVANCE_CONTACT` | Privacy Policy | Compliance contact if required in your country | Name + email, or remove/leave blank after legal review |
| `SUPPORT_RESPONSE_PROMISE` | FAQ | Reply-time commitment | Only add a promise you can keep (e.g. `"We aim to reply within 48 hours."`), or leave blank |

### Hosting, Analytics & Product Disclosures
| Token | Used in | Why it matters | What you need to provide |
|---|---|---|---|
| `HOSTING_PROVIDER` | Privacy Policy | Tells visitors where the website is hosted | Confirm exact website host (currently planned: `Vercel`) |
| `API_HOST` | Privacy Policy | Tells visitors where the API runs | Confirm exact API host (currently planned: `Netlify Functions`) |
| `ANALYTICS_TOOL` | Privacy Policy, Data & Privacy | Discloses whether analytics run | Confirm exact tool (e.g. `Umami`) or state `"None right now"` |
| `COOKIE_STATEMENT` | Privacy Policy | Must match actual browser cookies used | Confirm after checking analytics/hosting (e.g. `"No advertising or tracking cookies."`) |
| `VOICE_INPUT_NOTE` | Data & Privacy | Explains how voice input processes audio | Confirm provider/on-device behavior before shipping voice input |

### Data Retention Periods
| Token | Used in | Why it matters | What you need to provide |
|---|---|---|---|
| `RETENTION_WAITLIST` | Privacy Policy, Data & Privacy | How long confirmed waitlist emails are kept | e.g. `"12 months"` after launch (confirm with legal review) |
| `RETENTION_UNCONFIRMED` | Privacy Policy, Data & Privacy | How long unconfirmed sign-ups are kept | e.g. `"30 days"` |
| `RETENTION_FEEDBACK` | Privacy Policy, Data & Privacy | How long feedback submissions are kept | e.g. `"24 months"` |
| `RETENTION_LOGS` | Privacy Policy, Data & Privacy | How long server logs are kept | e.g. `"30 days"` |

### Offer & Legal Clauses
| Token | Used in | Why it matters | What you need to provide |
|---|---|---|---|
| `EARLY_BIRD_OFFER` | Terms, FAQ (also hidden gracefully on homepage via `EarlyBird.tsx`) | Exact launch perk for waitlist members | Final offer wording (do not promise a discount % until decided) |
| `EARLY_BIRD_EXPIRY` | Terms of Service | When the early-bird offer expires | Specific date or window (e.g. `"within 30 days of Pro launch"`) |
| `LIABILITY_CAP` | Terms of Service | Caps legal liability for the free pre-launch site | Fixed amount/wording approved by a lawyer |
| `GOVERNING_LAW` | Terms of Service | Country/jurisdiction whose laws apply | Confirm with a lawyer (e.g. `"India"`) |
| `JURISDICTION_CLAUSE` | Terms of Service | Courts clause (optional) | Confirm with a lawyer, or leave blank |

---

## 2. Other Config Tokens (Not Currently Blocking Built Pages)

Still listed in `apps/web/src/config/site.config.ts` for later or optional use:

- `DOMAIN` — final custom domain after name/trademark check (also set `NEXT_PUBLIC_SITE_URL` in Vercel).
- `EMAIL_POSTAL_ADDRESS` — postal address for email footers (if required by your local law).
- `FEEDBACK_REPLY_PROMISE` — optional line shown after submitting feedback.
- `EARLY_BIRD_CODE` — promo code to send at launch.
- `PRO_PRICE_MONTHLY` / `PRO_PRICE_YEARLY` — only needed after survey decides pricing and `pricing.showPrices` is flipped to `true` in `apps/web/src/config/pricing.config.ts`.
- `PRO_CANCELLATION_TERMS` — needed before Pro subscriptions go on sale.
- `GOOGLE_FORM_URL` — optional fallback waitlist form URL.
- `INSTAGRAM_HANDLE` — only after name/handle check.
- `PLAY_STORE_URL` — only when the Android app is live on Google Play.

---

## 3. External / Product Decisions Needed Outside `site.config.ts`

1. **Legal review:** Have a qualified lawyer review `/privacy`, `/terms`, and `/data` (all currently show a `"Draft"` banner while tokens are unresolved).
2. **Waitlist email domain (known separate item):** Sending confirmation emails to arbitrary visitors requires verifying a custom sending domain in Resend (not changed in this audit).
3. **Production dependency security updates (API major-version items require approval):**
   - `apps/web`: **Resolved (0 production vulnerabilities)** by overriding `postcss` to `^8.5.35` while staying on `next@15.5.29`. (Two dev-only audit items remain outside production runtime.)
   - `apps/api`: `npm audit --omit=dev` flags `deepmerge-ts` and `effect` (via `prisma@6.19.0`) and `zod <4.6.6`; automated fixes propose `prisma@7.10.1` and `zod@4.6.7` (breaking changes — not applied blindly). Note: API body limit is `10kb` and every Zod schema has explicit `.max()` bounds, mitigating the Zod oversized-collection risk.
4. **Day Planner scope confirmation:** Confirm you want to keep the Day Planner listed as **Free / At launch** (see `DEVIATIONS.md` item 17).
5. **Pre-launch strict check:** Once all 20 active tokens above are filled in, run:
   ```bash
   STRICT_PLACEHOLDERS=1 NEXT_PUBLIC_SITE_URL=https://YOUR-REAL-DOMAIN npm run build:web
   ```
   It must exit with status `0` before public launch.
