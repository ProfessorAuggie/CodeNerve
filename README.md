# CodeNerve

A coding practice site by **Vaibhav Kushwaha**.

[Open CodeNerve](https://codenerve.vercel.app/) · [Browse problems](https://codenerve.vercel.app/problems) · [Explore the roadmap](https://codenerve.vercel.app/roadmap) · [Open the LPU portal](https://codenerve.vercel.app/lpu)

![An interactive binary search on the CodeNerve homepage](./public/share.png)

## Enable independent accounts

CodeNerve and DSAlgo Lab share Supabase email authentication. Each app stores progress in its own tables. The steps below apply when setting up a new environment.

1. Review and apply the [CodeNerve migrations](./supabase/migrations) in order on the target project. Skip migrations already applied. Row-level policies restrict each authenticated user to their own record.
2. Enable email authentication and new signups. Include the numeric code `{{ .Token }}` in both the Magic Link and Confirm signup email templates. Configure custom SMTP for public signups. The default email service restricts recipients.
3. In CodeNerve's Vercel settings or local `.env.local`, set `NEXT_PUBLIC_CODENERVE_SUPABASE_URL` and `NEXT_PUBLIC_CODENERVE_SUPABASE_PUBLISHABLE_KEY` from that project. Use only the public `sb_publishable_` key. Never expose a database password or service key.
4. Rebuild and open **Sign in → Independent**. Verify an email code, bookmark a problem and wait for **Synced**. Sign in on another device to check the bookmark, then confirm a different account cannot see it.

The canonical production origin uses CodeNerve’s public project URL and publishable key by default. Other origins need both settings. When the provider is disabled, the Independent tab reports that sign-in is unavailable and offers a retry. Institutional and independent accounts keep separate progress even when the emails match.

## What gets saved

| Account | Server storage | Records |
| --- | --- | --- |
| Independent learner | Supabase with row-level security | Problem status, notes, solution links, bookmarks, lesson completion, quiz scores, custom problem sets, theme, study track and timeline plan |
| Approved institutional student | MongoDB through the authenticated learning API | The same study data and preferences. The roster receives solved IDs, lesson completion and quiz scores. Notes, links and bookmarks stay private. |
| Faculty | Supabase for verified independent admins or MongoDB for the institutional faculty account | A private test library with selected problems, instructions, cohort, duration, marks and due date |

The browser keeps a local copy for offline changes. Wait for **Synced** before signing out or clearing site data. Click the progress status to retry. When an institutional student first syncs, the current browser supplies existing progress if the server has no snapshot. Use the browser with your existing work first. Later sessions restore the server snapshot and merge pending changes. Reset clears progress on both tracks across devices and keeps custom sets and preferences.

## Practice a topic

Choose a number in the binary search demo. Step through the comparisons, or press Play to see which half of the array stays in the search. Below the demo, open a topic card to see its practice problems.

| Track | Contents |
| --- | --- |
| [Global DSA](https://codenerve.vercel.app/roadmap/patterns) | 308 problems, a prerequisite graph and a map of coding patterns |
| [LPU](https://codenerve.vercel.app/lpu) | 289 problems and 12 units across CSE202 and CSE205 |

The tracks share 100 problems, for **497 practice entries**. Filter by topic, difficulty, platform or completion status. **Solve** opens the exercise on the original coding platform. **Visualize** opens an [AlgoNerve](https://algonerve.vercel.app/) lesson for the exercise or a related technique. The [pattern map](https://codenerve.vercel.app/roadmap/patterns) pairs 127 patterns with exercises. When the lesson teaches a related method, a note explains how to apply it. Some exercises appear in multiple courses or with different solution methods and keep separate progress records.

Visitors can browse without an account. Guest preferences stay on the device.

The [faculty portal](https://codenerve.vercel.app/admin) supports enrollment, approval, profile management and test preparation. Older browser assignments are labeled **On this device**. Choose **Save to server** for any you want in your library. New tests also remain on the originating device for matching LPU students. Server library copies are private and do not distribute exams to other students or devices.

## Run locally

Use Node.js 24 and npm. Open the folder containing `package.json` in Antigravity or your preferred editor.

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Public study pages work without a database.

### Account services

Copy `.env.example` to `.env.local` for local development. Set these variables in Vercel’s project settings for production, then redeploy. Keep secrets on the server and out of version control.

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection for institutional accounts, learning data, faculty tests and roster operations |
| `JWT_SECRET` | Private random signing key for student and faculty sessions. Generate one with `openssl rand -hex 32`. |
| `ADMIN_PASSCODE` | Private, unique passcode for faculty access |
| `GOOGLE_SHEET_WEBHOOK_URL` | Optional Apps Script endpoint for syncing authorized roster data |

Account actions require server confirmation. If a required setting is missing, sign-in remains unavailable. Existing users may need to sign in again after the update. `/api/health` reports database connectivity. For optional Google Sheets sync, review `google-apps-script/CodeNerveGoogleSheet.gs` and restrict access to the destination sheet before configuring the webhook.

## Verify changes

```sh
npm test
npm run lint
npm run build
npm run typecheck
npm audit
npm start
```

`npm test` checks catalog references and destination domains. It also runs isolated account, session and progress tests with simulated storage and database responses. External problem pages can change independently of the catalog.

For the browser suite, leave the production server running and use a second terminal with a Python environment.

```sh
python -m pip install playwright
python -m playwright install chromium
python -B scripts/browser.py http://localhost:3000
python -B scripts/roadmap.py http://localhost:3000
```

The browser suite tests practice, navigation, themes, roadmaps and progress. It also simulates account responses, faculty save retries and fresh-browser restores on localhost. It never needs real credentials.

## Project layout

- `src/app` holds the Next.js App Router pages and API routes.
- `src/views` and `src/components` contain the study tools and responsive layout.
- `src/data` holds the problem catalog, maps, lessons and visualizer links.
- `src/store` manages preferences and local progress. The sync adapters in `learning` and `src/lib` reconcile server updates.
- `src/lib` and `src/models` handle the API, accounts and optional roster sync.
- `scripts` contains the active validation and browser tests.

CodeNerve shares its indigo and midnight themes with [AlgoHub](https://algohub-auggie.vercel.app/), [DSAlgo Lab](https://dsalgolab.vercel.app/) and [AlgoNerve](https://algonerve.vercel.app/).

### Configure hosted email for CodeNerve

From the repository root, run `python3 scripts/configure_email.py` with Python 3.9 or later. The script targets the shared production Supabase project in Mumbai. It enables email signup and sign-in, requires confirmation, and replaces the confirmation and magic link subjects and bodies with the [shared OTP template](supabase/email-otp.html). It leaves existing SMTP settings alone by default.

Enter a short-lived [Supabase personal access token](https://supabase.com/dashboard/account/tokens) at the hidden terminal prompt. Keep this token out of Git, chat and client-side variables. Revoke it after setup. The script also accepts a private environment variable named `SUPABASE_ACCESS_TOKEN`.

- Use `python3 scripts/configure_email.py --check` for a read-only check.
- Use `python3 scripts/configure_email.py --smtp` to also configure public delivery. Supply your verified sender address, SMTP host, port, username and password when prompted. The built-in sender is restricted to project team addresses.
- Verify delivery by requesting a code for your own address at [CodeNerve sign-in](https://codenerve.vercel.app/login?account=independent) and [DSAlgo Lab](https://dsalgolab.vercel.app/). The script checks configuration only and sends no email.

### Switching between learner and admin

An independent learner with a private admin grant can sign in with a verified email and open [the faculty portal](https://codenerve.vercel.app/admin). Choose **Open admin** to enter faculty mode. **Return to learner** restores the learner view. Sign out separately when finished. Reloading ends elevated mode.

Apply the admin migrations in order. Manage authorized addresses only in the private `codenerve_private.admin_grants` table using a trusted database administrator account. Each row authorizes the current verified owner of its lowercase email address. Remove the row to revoke the grant. The server rechecks access on every privileged request. The institutional roster still requires MongoDB.
