# Google Flow UI — AI Image Generator

A modern, full-stack **Next.js 14** web application that serves as a custom frontend interface for AI image generation. The app connects to Google's AI backends (Google Cloud Vertex AI and Google Flow/ImageFX via `labs.google`) and displays generated images directly in the browser — without ever opening the Google website directly.

---

## Project Goal

> Build a desktop/web application where a user can type a prompt, attach images, submit a request, and receive AI-generated images — by sending requests to Google's AI backends directly.

---

## Progress Overview

| Feature | Status | Notes |
|---|---|---|
| Next.js 14 App with UI | ✅ Complete | Full responsive frontend |
| Vertex AI Integration | ⚠️ Partial | Blocked by billing requirement |
| Google Flow / ImageFX Integration | 🔄 In Progress | Cookie-based auth implemented |
| Dual-Provider Architecture | ✅ Complete | Toggle between Pro and Free routes |
| Security & Secrets Management | ✅ Complete | `.env.local` + `.gitignore` configured |
| Image Gallery + Download | ✅ Complete | Shows results, supports download |
| Reference Image Upload | ✅ UI Complete | Upload preview works; backend not wired |

---

## Features Built

### 1. Full-Stack Next.js 14 Application ✅
**Progress:** Complete

The entire frontend and backend is built using Next.js 14 App Router, giving us both server-side API routes and a reactive React frontend in a single project.

- Responsive dark-mode UI styled with TailwindCSS
- App Router with distinct pages: `/` (landing), `/pro`, `/free`
- Persistent top navigation to switch between providers
- Image gallery that renders above the prompt input after generation
- Per-image download button
- Reference image upload UI with preview and removal

**Scope:** Full-stack web app, local development server  
**Limitation:** Not deployed to production yet — runs locally only via `npm run dev`

---

### 2. Google Cloud Vertex AI Integration (`/api/generate`) ⚠️
**Progress:** Implemented but blocked by billing

A backend API route that talks to Google Cloud's `aiplatform.googleapis.com` endpoint to generate images using the official **Imagen** model.

- Sends a POST request with a text prompt to the Vertex AI API
- Uses `GOOGLE_CLOUD_PROJECT_ID` and `GOOGLE_CLOUD_ACCESS_TOKEN` from `.env.local`
- Returns base64 image data from Vertex AI response

**Scope:** Intended for production-grade image generation using Google's Imagen model  
**Limitation:**
- ❌ Requires Google Cloud Billing to be enabled — currently returns a `403 PERMISSION_DENIED` error
- ❌ Access tokens from `gcloud auth print-access-token` expire every ~60 minutes and must be manually refreshed
- ❌ Cannot use `gcloud` CLI without it being installed on the machine

---

### 3. Google Flow / ImageFX Integration (`/api/generate-free`) 🔄
**Progress:** Implementation complete — awaiting valid session cookie

A reverse-engineered backend route that calls the **real** Google ImageFX API endpoint (`aisandbox-pa.googleapis.com`) — the same one used by [labs.google/fx/tools/image-fx](https://labs.google/fx/tools/image-fx) — using a browser session cookie for authentication.

**How it works:**
1. The user copies their Google session cookies from Chrome DevTools on the labs.google site
2. Cookies are stored in `.env.local` as `GOOGLE_COOKIE`
3. On each generation request, the server exchanges the cookie for a short-lived Bearer token
4. The Bearer token is used to call the ImageFX generation API (Imagen 3.5 model)
5. Up to 4 generated images are returned as base64 and displayed in the gallery

**Scope:** Free-tier image generation using Google's Imagen 3.5 — no billing required, uses the same model as the Google Flow website  
**Limitation:**
- ⚠️ Session cookies expire every few days — must be refreshed manually
- ⚠️ Relies on an **unofficial, reverse-engineered** endpoint — Google may change or block it without notice
- ⚠️ Only the authentication cookies from `labs.google` work (not general Google cookies)
- ❌ Does not support reference image uploads yet (prompt-only generation for now)

---

### 4. Dual-Provider Architecture ✅
**Progress:** Complete

The app has a clean two-path routing system allowing the user to switch between backends with a single click.

- **Landing page** (`/`): Two large buttons to choose your provider
- **Pro page** (`/pro`): Sends to `/api/generate` → Vertex AI (Imagen, official)
- **Free page** (`/free`): Sends to `/api/generate-free` → Google ImageFX (Imagen 3.5, via session cookies)
- Shared `ImageGenerator` component accepts a `provider` prop to dynamically switch endpoints

**Scope:** Both providers use the same UI — the backend is swapped transparently  
**Limitation:** Cannot have both providers active simultaneously in one session

---

### 5. Security & Secrets Management ✅
**Progress:** Complete

All API keys, access tokens, and session cookies are stored exclusively in `.env.local` which is excluded from Git via `.gitignore`.

- `.env.local` never committed to GitHub
- GitHub Push Protection was triggered and resolved when a token was accidentally staged
- Git history was cleaned to remove the leaked token from all previous commits

**Scope:** Local development security  
**Limitation:** For production deployment, secrets would need to be managed via environment variables in the hosting platform (e.g., Vercel, Railway)

---

## Getting Started

### Prerequisites
- Node.js 18.17+
- A Google account (for the ImageFX/Free Tier path)
- Google Cloud project with billing enabled (for the Vertex AI/Pro path)

### Installation

```bash
git clone https://github.com/rhyleematte/AI-image-generator-with-google-workflow.git
cd AI-image-generator-with-google-workflow
npm install
```

### Environment Setup

Create a `.env.local` file in the root directory:

```env
# For Vertex AI (Pro path) — requires Google Cloud billing
GOOGLE_CLOUD_PROJECT_ID=your_project_id
GOOGLE_CLOUD_ACCESS_TOKEN=ya29.your_access_token

# For Google ImageFX (Free path) — uses browser session cookies
GOOGLE_COOKIE=your_google_cookie_here
```

#### How to get `GOOGLE_CLOUD_ACCESS_TOKEN`
1. Install and authenticate [Google Cloud SDK](https://cloud.google.com/sdk)
2. Run: `gcloud auth print-access-token`
3. Paste the output into `.env.local`

#### How to get `GOOGLE_COOKIE`
1. Open [labs.google/fx/tools/image-fx](https://labs.google/fx/tools/image-fx) and log in
2. Press `F12` → Console tab
3. Type `allow pasting` and press Enter
4. Type `copy(document.cookie)` and press Enter
5. Paste the result into `.env.local` as `GOOGLE_COOKIE=...`
6. Note: Cookies expire every few days — repeat this step to refresh

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## App Structure

```
/
├── app/
│   ├── page.tsx              # Landing page — choose provider
│   ├── pro/page.tsx          # Vertex AI page
│   ├── free/page.tsx         # Google ImageFX page
│   └── api/
│       ├── generate/         # Vertex AI backend route
│       └── generate-free/    # Google ImageFX backend route
├── components/
│   ├── ImageGenerator.tsx    # Shared image generation UI
│   └── Navigation.tsx        # Top navigation bar
└── .env.local                # Secret keys (not committed to Git)
```

---

## Known Limitations

| Limitation | Impact | Workaround |
|---|---|---|
| Vertex AI requires billing | Pro path returns 403 | Enable billing in Google Cloud Console |
| Access tokens expire in ~60 min | Pro path stops working | Run `gcloud auth print-access-token` again |
| Google cookies expire in days | Free path stops working | Re-copy cookie from DevTools |
| ImageFX API is unofficial | May break without warning | No permanent fix — monitor for changes |
| No reference image support in API | Upload UI exists but doesn't affect generation | Future work |
