# CoolCycle Local Setup

## Requirements

- Node.js 22 LTS or compatible modern Node.js
- npm 10+
- Git

## Install and run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Configure Google sign-in

The downloaded Google OAuth JSON is a Google Cloud credential. Keep it outside
the repository and never add its client secret to Next.js environment variables
or browser code.

1. In Google Cloud Console, open **APIs & Services → Credentials** and edit the
   OAuth 2.0 web client.
2. Add the Supabase callback URL as an authorized redirect URI:
   `https://<your-project-ref>.supabase.co/auth/v1/callback`.
   The local `http://localhost:3000` URI is for the app itself and is not the
   Supabase provider callback.
3. In Supabase Dashboard, open **Authentication → Providers → Google**, enable
   Google, and enter the OAuth client ID and client secret from the downloaded
   JSON file.
4. In **Authentication → URL Configuration**, allow
   `http://localhost:3000/auth/callback` and the production
   `https://<your-domain>/auth/callback` URL.
5. Restart the app. The account page will redirect to Google and return through
   `/auth/callback`; successful users are sent to the requested internal page.

Google accounts are verified by Google and can create a CoolCycle profile
through the existing profile migration. Do not commit the downloaded JSON or
rotate the client secret if it has already been exposed in source control.

## Phase 1: configure Supabase email accounts

1. Create a Supabase project and open **Project Settings → API**.
2. Copy the project URL and publishable key into `.env.local`, created from `.env.example`.
3. Copy the **service_role** key to `SUPABASE_SERVICE_ROLE_KEY`. It is used only by server-side account deletion and private CoolBrain database functions. Never expose it in browser code or commit it.
4. Apply `supabase/migrations/202610060001_profiles.sql` in the Supabase SQL Editor (or through the Supabase CLI).
5. In **Authentication → URL Configuration**, set the local Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the redirect allow list. Add your production HTTPS callback URL before deployment.
6. Enable email confirmations in **Authentication → Providers → Email**. Configure a trusted production SMTP provider so verification and reset messages are delivered reliably.
7. Set the Auth password policy to at least 12 characters and require mixed character types. CoolCycle also validates this policy in its account forms.
8. Restart the development server after editing `.env.local`.

The migration creates a profile for every new auth user with a default `user` role. Profile reads/updates require a confirmed email and matching user ID. Authenticated users receive column-level permission to edit only `display_name` and `notification_preferences`; the role cannot be changed through the client. To promote the first administrator, verify the account and make the role change from the trusted Supabase SQL Editor. Never give end users a service-role credential.

For a first administrator, replace the sample email and run this only in the trusted SQL Editor:

```sql
update public.profiles
set role = 'admin'
where id = (
  select id
  from auth.users
  where lower(email) = lower('admin@example.com')
    and email_confirmed_at is not null
);
```

`/account/settings` is server-guarded and requires a confirmed email. After sign-in, users are sent back to their requested internal page (or to account settings by default). Passwords remain with Supabase Auth; the application never stores or hashes them.

## Validate

```bash
npm run typecheck
npm test -- tests/unit/auth-policy.test.ts
npm run lint
npm run build
```

### Phase 1 manual checks

- Sign up, receive the confirmation email, and verify; unverified accounts must not open account settings.
- Try a wrong password, request a password reset, and complete the reset using the emailed link.
- Sign in from a protected settings URL and confirm the redirect returns there.
- Save a display name and notification preferences; try changing `role` from the browser and confirm the database rejects it.
- Request an email change and confirm the new address before relying on it.
- Delete a test account after entering its email and confirm its profile is removed.

Do not test deletion with an account containing data you need. Supabase Auth enforces provider-level abuse limits; configure production SMTP and review Supabase Auth rate-limit settings before launch.

## Phase 2: configure role-protected admin tools

1. Apply `supabase/migrations/202610060002_admin_notifications.sql` after the Phase 1 profiles migration.
2. Use the trusted Supabase SQL Editor to assign `role = 'admin'` to the verified administrator account as shown above. No admin passcode is used.
3. Sign in at `/admin-login` with that account. The Ctrl+Shift+A shortcut or five quick CoolCycle-logo taps only reveals the login page; it does not grant access.
4. In **My Account → Account settings**, an admin can optionally enroll an authenticator app. Once enabled, the server requires AAL2 for admin APIs and the database `is_admin()` policy also requires an AAL2 JWT.
5. Visit `/admin/notifications` to send, schedule, edit, resend, and delete notifications. Selected audiences are limited to confirmed accounts.
6. Successful admin access is recorded in `admin_login_events`. Login event reads, admin notification operations, selected-recipient access, and each user's notification-read state have explicit RLS policies in the migration.

All data mutations use same-origin requests and user-scoped Supabase sessions; the server checks confirmed email and the profile role before operations. Notification table writes are additionally restricted by RLS. Admin login audit writes, MFA policy updates, and target-account listings use security-definer RPCs that recheck admin identity in the database. The service-role key remains limited to account deletion. Keep it private.

### Phase 2 manual checks

- Open the login page using Ctrl+Shift+A and by tapping the logo five times. Confirm neither action itself authenticates.
- Sign in as a non-admin, then try `/mission-control`, `/admin/notifications`, and the admin API. Confirm only a generic “Access denied” result and no admin data.
- Sign in as a verified admin and check that the login audit event is created.
- Enroll admin TOTP, sign out, and verify the code is required before opening admin pages or making direct database operations. Disable TOTP only after confirming the current code.
- Create an all-user notice and a selected-user notice, schedule/expire one, edit, resend, and delete. Confirm draft/incomplete writes are not visible to public users.
- Using a normal authenticated account, try direct Supabase INSERT/UPDATE/DELETE on `notifications`; each operation must be rejected by RLS.

If an administrator loses their authenticator, recover the account only after verifying identity through a trusted out-of-band process. A trusted operator must reset `profiles.mfa_required` in the SQL Editor and recover the Supabase Auth factor; do not expose an unauthenticated MFA bypass endpoint.

## Phase 3: configure CoolBrain with Groq

1. Create a Groq API key at [console.groq.com](https://console.groq.com/). Put it in `.env.local` as `GROQ_API_KEY`. It is read only by the server route; do not use a `NEXT_PUBLIC_` prefix, add it to browser code, or commit it.
2. Apply `supabase/migrations/202610060003_coolbrain.sql` after the profiles and admin-notifications migrations. This creates per-user chat history and a server-only rate-limit store. Verified signed-in users can read and delete only their own conversations.
3. The default text model is `openai/gpt-oss-20b`. The default vision model is `qwen/qwen3.8-27b`. Override them with `GROQ_MODEL` and `GROQ_VISION_MODEL` in `.env.local`.
4. Restart the app after adding the key. The server sends the key only to Groq’s OpenAI-compatible API and never returns it to the browser.

CoolBrain streams text responses and renders sanitized Markdown. Signed-in, verified users can reopen and delete saved conversations; only message text is retained, not uploaded images or recorded audio. Guests keep conversation context only while their current page is open. Images are validated and compressed in the browser before upload. Speech uses the browser’s Web Speech API when available; otherwise the browser records a short clip and sends it to the server for Groq Whisper transcription.

Groq model availability and rate limits are account-specific and can change. Do not submit passwords, payment information, private customer records, or other sensitive material. Review Groq’s data, rate-limit, and retention settings before production use.

### Phase 3 manual checks

- Ask a text question and confirm the response streams, renders Markdown safely, and has a working copy button.
- Sign in with a verified account, send a question, refresh, reopen its conversation, and delete it. Confirm a second account cannot read or delete it.
- Ask as a guest and confirm the chat works but is not persisted after refresh.
- Upload a valid appliance photo; confirm it is compressed before sending and the explanation appears in chat. Reject unsupported types, a source image over 12 MB, and a result that cannot be compressed below 1.5 MB.
- Test live speech on a browser with Web Speech support; select a language and confirm interim/final text. Test a browser without it and confirm recording/transcription fallback. Deny microphone permission and confirm the UI explains how to recover.
- Exceed the application rate limit and confirm a clear 429 message. Simulate a Groq quota 429 and confirm the provider-limit message appears. Test offline/API errors and confirm a safe retry message.
- Inspect browser source, network requests, and built client assets; confirm `GROQ_API_KEY` never appears. Confirm the Groq key is sent only by the server.
- Directly query another account’s conversation/messages through the Supabase API and confirm RLS denies access. Try inserting an assistant-role message as an authenticated client and confirm RLS rejects it.

## Later phase

The public real-time notifications page and per-user read/unread interactions remain for the next confirmed phase.

Keep all private provider credentials in server-only environment variables. `NEXT_PUBLIC_*` values are public by design.
