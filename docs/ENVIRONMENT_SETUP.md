# CGSOFT SOLUTIONS — Environment Setup Guide

## 1. Local Environment File

Copy `.env.example` to `.env.local` for local development (never commit `.env.local`):

```bash
cp .env.example .env.local
```

---

## 2. Complete Environment Variables Reference

| Variable | Required | Scope | Description |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Yes | Client & Server | Canonical production URL (`https://www.cgsoft.in`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Client & Server | Supabase project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Client & Server | Supabase public `anon` / publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes (Server/Scripts) | **Server-only** | Privileged Supabase service-role key (used by `/api/enquiries`, `/api/tracking/whatsapp`, and bootstrap/verify scripts; **never** expose with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SUPABASE_MEDIA_BUCKET` | Optional | Client & Server | Public media storage bucket name (defaults to `cgsoft-media`) |
| `SETTINGS_ENCRYPTION_KEY` | Recommended | **Server-only** | Secret passphrase (16+ chars, recommended 32+ random chars) for AES-256-GCM encryption of Admin-managed SMTP passwords in `integration_settings`; falls back to `SUPABASE_SERVICE_ROLE_KEY` if omitted |
| `SMTP_HOST` | Optional | **Server-only** | Fallback SMTP hostname for enquiry alerts if not configured in `/admin/settings` |
| `SMTP_PORT` | Optional | **Server-only** | SMTP port (`587` STARTTLS or `465` TLS; defaults to `587`) |
| `SMTP_USER` | Optional | **Server-only** | SMTP authentication username |
| `SMTP_PASS` | Optional | **Server-only** | SMTP authentication password / app password |
| `SMTP_FROM` | Optional | **Server-only** | Default sender email address (e.g. `contact@cgsoft.in`) |
| `ENQUIRY_NOTIFY_EMAIL` | Optional | **Server-only** | Destination inbox for new enquiry alerts (falls back to `SMTP_FROM` / `SMTP_USER`) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Optional | Client & Server | Cloudflare Turnstile site key to render anti-spam verification on enquiry forms |
| `TURNSTILE_SECRET_KEY` | Optional | **Server-only** | Cloudflare Turnstile server verification secret |
| `WHATSAPP_CLOUD_ACCESS_TOKEN` | Optional | **Server-only** | Meta WhatsApp Cloud API permanent token for automated lead alert templates |
| `WHATSAPP_PHONE_NUMBER_ID` | Optional | **Server-only** | Meta WhatsApp Cloud API sender phone number ID |
| `WHATSAPP_NOTIFY_TO` | Optional | **Server-only** | Recipient phone number (E.164 without `+` or digits) for Cloud API lead alerts |

---

## 3. Security Rules

- Never commit `.env.local`, `.env.production`, database dumps, or raw API keys to Git.
- Add all production variables inside **Vercel → Project → Settings → Environment Variables** (`Production`, `Preview`, and `Development` as appropriate).
- Ensure **only** variables intentionally meant for the browser carry the `NEXT_PUBLIC_` prefix.
