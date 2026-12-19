# Aghosh UK website (Next.js + Payload CMS)

Public website built with Next.js App Router and TypeScript. Payload CMS runs in the same project at `/admin`, using Neon PostgreSQL.

## Accounts to create

You will eventually need these free accounts. For Phase 1, create GitHub and Neon only.

1. **GitHub:** open [github.com/signup](https://github.com/signup), register with your email, and verify it. This is used to connect the project to Vercel later.
2. **Neon:** open [neon.tech](https://neon.tech), choose Sign up, then create a project named `aghosh-uk`. Choose a European region close to your hosting. In the Neon dashboard choose **Connect**, select the pooled connection string, and keep it private.
3. **Stripe:** open [dashboard.stripe.com/register](https://dashboard.stripe.com/register). Keep the account in test mode; do not activate live payments yet.
4. **Resend:** open [resend.com/signup](https://resend.com/signup). Verify your email; a sending domain can be added in Phase 3.
5. **Vercel Blob:** create a Blob store in the Vercel dashboard when connecting this project. The Payload adapter uses the generated `BLOB_READ_WRITE_TOKEN`; local uploads continue to use `.data`.
6. **Vercel:** open [vercel.com/signup](https://vercel.com/signup) and choose Continue with GitHub. Deployment is handled in Phase 5.

## Phase 1: run Payload locally

Payload 3 currently requires Node.js `24.22.3` or newer in the Node 24 line, and a supported Next.js version. Check your installed version in PowerShell:

```powershell
node --version
```

If it is below `v24.22.3`, update Node from PowerShell:

```powershell
winget upgrade --id OpenJS.NodeJS.LTS --exact
```

If Winget says Node.js is not installed, run:

```powershell
winget install --id OpenJS.NodeJS.LTS --exact
```

Close and reopen VS Code, then run `node --version` again.

1. In Neon, open your project and copy the **pooled** connection string from **Connect**. It should start with `postgresql://` and include `sslmode=require`.
2. Open the existing `.env.local` file in the project. **Do not replace it**; add these two lines and put your Neon URL on the first line:

```env
DATABASE_URL=PASTE_YOUR_PRIVATE_NEON_CONNECTION_STRING_HERE
PAYLOAD_SECRET=PASTE_A_RANDOM_SECRET_HERE
```

3. To generate a private secret, run this in the project folder and copy the output into `PAYLOAD_SECRET` in `.env.local`:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

Never paste `.env.local` or its values into chat or commit it to GitHub. `.env.example` contains placeholders only.

4. Install project dependencies:

```powershell
npm install
```

5. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your local environment. Use a password with at least 14 characters, uppercase and lowercase letters, a number, and a symbol. Run `npm run payload:bootstrap-admin` to create the initial administrator; this command only works while the Users collection is empty.
6. Run `npm run dev`, then open [http://localhost:3000/admin](http://localhost:3000/admin). After logging in, use **Users** to add staff and assign one of the available roles: Administrator, Editor, Finance, or Viewer. Only an Administrator can manage user accounts and change roles; public user creation is disabled.

Admin sessions expire after 15 minutes. Payload login cookies are HttpOnly, SameSite=Lax, and Secure in production. Payload CORS and CSRF trust only the origin configured by `NEXT_PUBLIC_SITE_URL`.

The database schema is created by Payload in development. Stop the local server with `Ctrl+C`.

## Phase 2: content management in Payload

The Payload admin now includes Appeals, Pages, Posts, Media, and Resources, plus Site Settings, Navigation, and Home Page globals. In **Navigation**, editors can change each menu label/link, dropdown heading and description, main links, and add multiple additional titled link lists. Administrators and Editors can manage content; public reads are limited to published content where drafts/statuses are enabled. Appeals, Pages, and Posts keep draft versions.

No separate migration command is needed for local development: the existing Postgres adapter pushes schema changes when `npm run dev` starts. Do not use this development schema-push behavior for production; production migrations and persistent media storage are handled in Phase 5.

Media files are stored locally under the ignored `.data` folder for development. The Media collection creates resized WebP variants and requires alternative text. Vercel uses Blob storage so uploaded media persists across deployments. Hero blocks and homepage banners can use an optional public, direct MP4/WebM video URL instead of the background image; the image remains the poster. Video uploads are not enabled in the CMS Media collection.

The existing homepage is now a published Page with the slug `home`. The `/` route renders its Page Builder sections, and the original static homepage remains as a fallback if that document is missing. In `/admin`, open **Pages → Home → Page content** to add and reorder sections. The `npm run payload:seed-homepage` command creates the starter page only when no `home` page exists; it never overwrites an existing page.

## Phase 3: donations (Stripe test mode)

Donors, donations, and contact messages are stored in the same Payload database configured with Neon. Stripe Checkout and webhook events use test mode only. No card details are stored by this project.

Add these values to the existing `.env.local` file if they are not already present. Do not replace the database connection or share the file:

```env
STRIPE_SECRET_KEY=your_test_secret_key
STRIPE_WEBHOOK_SECRET=your_local_webhook_signing_secret
NEXT_PUBLIC_SITE_URL=http://localhost:3000
RESEND_API_KEY=your_resend_api_key
DONATION_FROM_EMAIL=verified-sender@example.org
DONATION_STAFF_EMAIL=staff@example.org
```

In PowerShell, install the Stripe CLI, then close and reopen PowerShell:

```powershell
irm https://cli.stripe.com/install.ps1 | iex
```

Sign in to Stripe test mode:

```powershell
stripe login
```

Start the website in the project folder:

```powershell
npm run dev
```

In a second PowerShell window, forward Stripe test events to the local webhook:

```powershell
stripe listen --forward-to localhost:3000/api/webhook
```

Copy the `whsec_...` value printed by Stripe CLI into `STRIPE_WEBHOOK_SECRET` in `.env.local`, then restart the Next.js server. The CLI webhook secret is not the same as a secret key from the Stripe dashboard. Do not use Stripe CLI live-mode flags.

To make a test donation, open [http://localhost:3000/donate](http://localhost:3000/donate), select a published appeal, and use test card `4242 4242 4242 4242`, any future expiry date, and any three-digit CVC. Use any valid test email and postcode. Try one-off, monthly, Gift Aid, and a basket with more than one appeal.

After each payment, check **Donations** and **Donors** in `/admin`. The webhook marks successful, failed, refunded, and subscription events; the confirmation page checks the Checkout session. For recurring donations, test cancellation in Stripe test mode and confirm the subscription status changes in `/admin`.

## Production (Vercel)
## Phase 5: deploy to Vercel

Vercel Blob is the simplest fit for this project: it is available on Vercel Hobby, integrates directly with Payload, and Vercel supplies `BLOB_READ_WRITE_TOKEN` after you connect a Blob store. The free plan has usage limits; check Vercel's current Blob pricing before uploading large libraries or expecting high traffic.

The project is configured to run Payload migrations before each Vercel build. Production schema push is disabled. Local development keeps Payload's schema push enabled. The initial migration creates the current schema on an empty production database; use a new, empty Neon database for this first deployment. Earlier incremental migrations created during development schema-push are preserved in `migrations-legacy/` and are not part of the production migration list. For future schema changes, run `npm run payload -- migrate:create descriptive_name`, review and commit the generated migration, then deploy.

1. **Create and connect the Vercel project**
   - Push the project to a GitHub repository without committing `.env.local`.
   - In Vercel, choose **Add New → Project**, import the repository, and keep the detected Next.js framework settings.
   - Use Node.js 24.x for the Vercel build; `package.json` requires Node `24.22.3` or newer in the 24.x line.
   - Create a **public** Vercel Blob store in the same Vercel project, preferably in London (`lhr1`). Connect it to the project so Vercel adds `BLOB_READ_WRITE_TOKEN`. Media uploads are limited to 4 MiB to fit within Vercel's server upload request limit.
   - Set the Vercel Function Region to London (`lhr1`) if the project dashboard exposes that setting; `vercel.json` also sets it.

2. **Add environment variables in Vercel → Project → Settings → Environment Variables**
   - Required for build and runtime: `DATABASE_URL` (the new empty Neon database's pooled connection string), `PAYLOAD_SECRET` (at least 32 random characters), `NEXT_PUBLIC_SITE_URL` (the project's stable `https://<project-name>.vercel.app` URL), and `BLOB_READ_WRITE_TOKEN` (provided by the connected Blob store).
   - For the initial admin: `SETUP_TOKEN` (a long random, one-time secret), plus `ADMIN_EMAIL` and `ADMIN_PASSWORD` (credentials used by the existing `/api/admin/*` Basic Auth protection).
   - For test donations and emails: `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` from Stripe **test mode**, `RESEND_API_KEY`, `DONATION_FROM_EMAIL`, and optionally `DONATION_STAFF_EMAIL`.
   - Generate `PAYLOAD_SECRET` and `SETUP_TOKEN` with `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`; use separate generated values.
   - Set `NEXT_PUBLIC_SITE_URL` to the stable project URL, not a one-off hashed deployment URL. Do not edit the existing `.env.local` or its database connection for these deployment steps.

3. **Run and check database migrations**
   - Commit and deploy. Vercel runs `npm run vercel-build`, which executes `npm run payload:migrate` before `npm run build`. A migration failure fails the deployment rather than allowing Payload to start against an incomplete schema.
   - To run the initial migration manually from PowerShell instead, use the new Neon connection only in the current terminal session:

     ```powershell
     $env:DATABASE_URL = Read-Host "Paste the new, empty Neon database URL"
     npm run payload:migrate
     npm run payload:migrate:status
     Remove-Item Env:DATABASE_URL
     ```

     Do not run these commands against a database that already contains the development schema or data. Never use `migrate:fresh` on a database with data.

4. **Create the first Administrator with `SETUP_TOKEN`**
   - After the first deployment is ready, use PowerShell to submit the setup token, administrator email, and a password that meets the project's strong-password rules. `Read-Host -AsSecureString` hides the two secrets while typing:

     ```powershell
     $site = "https://<project-name>.vercel.app"
     $tokenSecure = Read-Host "SETUP_TOKEN" -AsSecureString
     $token = [System.Net.NetworkCredential]::new("", $tokenSecure).Password
     $email = Read-Host "Administrator email"
     $passwordSecure = Read-Host "Administrator password" -AsSecureString
     $password = [System.Net.NetworkCredential]::new("", $passwordSecure).Password
     $body = @{ setupToken = $token; email = $email; password = $password } | ConvertTo-Json
     Invoke-RestMethod -Uri "$site/api/setup-admin" -Method Post -ContentType "application/json" -Body $body
     Remove-Variable token, password, body, tokenSecure, passwordSecure
     ```

   - On success, remove `SETUP_TOKEN` from Vercel's Environment Variables and redeploy. The setup endpoint also refuses to create another user once any user exists.
   - Open `https://<project-name>.vercel.app/admin` and sign in with the new administrator's Payload credentials.

5. **Test the temporary `vercel.app` site**
   - Confirm the home page and `/our-work`, `/islamic-giving`, `/admin`, and `/api/appeals` load.
   - In Stripe **test mode**, add a webhook endpoint at `https://<project-name>.vercel.app/api/webhook` and subscribe to `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`, `invoice.paid`, `invoice.payment_failed`, `customer.subscription.updated`, and `customer.subscription.deleted`. Copy its `whsec_...` signing secret into `STRIPE_WEBHOOK_SECRET` in Vercel and redeploy.
   - Submit a test donation with Stripe test card `4242 4242 4242 4242`; verify the resulting donation in Payload and confirm the webhook delivery shows a successful response.
   - Upload an image in **Media**, redeploy, and confirm the image still loads from Blob storage. Keep Stripe in test mode until the live domain, email sender, and live Stripe configuration are reviewed.

`NEXT_PUBLIC_SITE_URL` is required and is used for canonical links, Payload CORS/CSRF, checkout return URLs, account emails, and sitemap links. No production URL falls back to localhost.

## Existing public pages
- The current public frontend is still static and uses `data/appeals.ts` and `data/posts.ts`.
- Phase 2 adds editable content models in Payload, but does not yet connect those models to the public frontend.
- Public pages are under `app/(frontend)/`; frontend integration is a separate follow-up.

## Current phase boundary
Phase 1 set up Payload, the Neon connection, and administrator roles. Phase 2 added content collections, site globals, and the homepage Page Builder. Phase 3 adds donations, donor records, Stripe test payments, and donation exports. Gift Aid reporting, the full forms inbox, imports, and deployment are handled in later phases.
