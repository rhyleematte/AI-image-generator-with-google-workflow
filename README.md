# Google Flow UI

A modern, responsive Next.js 14 web application designed as a custom frontend interface for generating images using Google Cloud Vertex AI (Imagen). 

## What We've Built So Far

1. **Full-Stack Next.js 14 Application:** 
   - Initialized a custom frontend utilizing Next.js App Router for backend API integration and frontend rendering.
   - Styled with TailwindCSS to deliver a polished, dynamic, and responsive aesthetic.

2. **Google Cloud Vertex AI Integration (`/api/generate`):**
   - Implemented a backend API route to securely communicate with the Google Cloud `aiplatform.googleapis.com` endpoint.
   - Designed to handle Google Cloud credentials securely via server-side environment variables.
   - Added a "simulation mode" fallback that returns sample images if tokens are missing or set to the default placeholder (`your_project_id_here`), preventing 500 Internal Server Errors during early development.

3. **Environment & Security Configuration:**
   - Configured `.env.local` to securely house the `GOOGLE_CLOUD_PROJECT_ID` and a temporary OAuth 2.0 `GOOGLE_CLOUD_ACCESS_TOKEN`.
   - Updated `.gitignore` to strictly exclude `.env.local` and `.next` build caches, successfully preventing secrets (like Google Cloud Access Tokens) from being leaked to GitHub via GitHub Push Protection.
   - Cleaned the local Git commit history to erase accidentally staged secrets.

4. **Google Cloud Enablement:**
   - Guided the setup process for enabling the **Vertex AI API** (Agent Platform) inside the Google Cloud Console.
   - Set up `gcloud` CLI workflows to quickly retrieve temporary access tokens for local development via `gcloud auth print-access-token`.

5. **Dual-Provider Architecture:**
   - Implemented a completely free, secondary image generation pipeline using Pollinations.ai via `/api/generate-free`.
   - Restructured the UI to include a new landing page (`/`) with a dual-path routing system.
   - Refactored the `ImageGenerator` component to seamlessly accept a `provider` prop and switch API endpoints.
   - Created distinct pages for `Vertex AI (Pro)` and the `Free Tier Studio`.

## Getting Started

First, ensure your Google Cloud credentials are set in `.env.local`:

```env
GOOGLE_CLOUD_PROJECT_ID=your_project_id
GOOGLE_CLOUD_ACCESS_TOKEN=ya29.your_access_token
```

Then, run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
