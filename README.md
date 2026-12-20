# Dysonway CV Studio

> **"Your Experience. Your Story. Your Next Opportunity."**

A world-class, completely free, privacy-first, AI-powered CV & Resume Builder SaaS platform built with **React + TypeScript + Vite + Tailwind CSS + Framer Motion + Zustand** on the frontend and **Node.js + Express + TypeScript + MongoDB (Mongoose) + Puppeteer + DOCX** on the backend.

---

## Core Highlights

- **100 Genuinely Distinct CV Templates** across 10 curated categories (15 Classic Professional, 15 Modern Corporate, 10 Minimalist, 10 Executive & Leadership, 10 Creative & Designer, 10 Technical & Developer, 10 Academic & Research, 10 Fresher & Graduate, 5 Elegant & Premium, 5 International & ATS-Friendly).
- **Real Dynamic Rendering Engine** (`ResumeDocumentRenderer.tsx`): 25 structural layout archetypes, 10 header variants, 10 heading styles, 6 skill display modes, and live CSS-scaled gallery thumbnails — zero static screenshots.
- **Complete Master Profile Builder**: Separated from individual resume snapshots so users edit once and create unlimited job-specific CVs. Covers Personal Info (with sensitive field hiding), Summary, Work Experience (with promotions/progression), Education, Skills, Projects, Certifications, Achievements, Languages, **all 24 Additional Professional Sections**, and **Custom Sections & Custom Fields** across 11 field types.
- **Advanced 3-Panel Live CV Editor & Design Studio**: Dynamic Google Fonts loader (50+ families across serif, sans-serif, display, handwriting, calligraphy, script, monospace), independent typography controls for all 8 text roles, **36 curated color palettes**, 13 color tokens, solid/gradient/pattern/image backgrounds, layout/column/sidebar/margin/spacing/photo/bullet/icon controls, section reordering, undo/redo history, version snapshots, and reusable saved themes.
- **Pixel-Perfect Exports (Zero Watermarks)**: Headless Chromium PDF generation via `puppeteer-core` sharing exact HTML/CSS/Google Fonts from the live preview, editable `.docx` Word export via `docx`, JSON master profile backup/import, and browser print styling.
- **Ethical AI Career Assistant & Job Description Matcher**: Works seamlessly out of the box with zero API key required (deterministic NLP engine), with optional OpenAI integration via `OPENAI_API_KEY`. Never fabricates employment history, credentials, or achievements — every suggestion requires explicit user review.
- **Security & Auth**: Email/password registration (`bcryptjs` cost 12), rotating HttpOnly refresh tokens, Google OAuth 2.0, LinkedIn OpenID Connect (with consent review — never overwrites existing profile data), rate limiting, Helmet, Mongo operator sanitization, Zod validation, RBAC, and account deletion.
- **Privacy-Safe Admin Panel**: Aggregate analytics, user activation/suspension, template enable/disable, category management, global announcements, and audit logs — administrators cannot read private user CV content.

---

## Project Structure

```
/frontend          React 18 + Vite + TypeScript + Tailwind CSS + Framer Motion
  /src
    /components    BrandLogo, TemplateThumbnail, ProtectedRoute, ToastContainer
    /features      CustomSectionsEditor, AdditionalSectionsEditor, DesignStudioPanel
    /hooks         useGoogleFonts (dynamic on-demand loader)
    /layouts       MarketingLayout, AppLayout
    /pages         Landing, Auth suite, Dashboard, ProfileBuilder, TemplateGallery,
                   ResumeEditor, JobMatcher, ExportHistory, Settings, AdminPanel
    /services      Axios API client with silent refresh token rotation
    /store         Zustand stores (auth, toast, theme)
    /templates     100-template catalog + ResumeDocumentRenderer engine
    /utils         Sample preview persona & empty profile factory
  /public/assets   Dysonway brand logo

/backend           Node.js + Express + TypeScript + Mongoose REST API
  /src
    /config        env, MongoDB connection, Passport Google OAuth strategy
    /controllers   auth, profile, resume, template, theme, export, ai, admin, upload
    /middleware    JWT/cookie auth, RBAC, rate limit, sanitize, upload, validate, errors
    /models        All 15 Mongoose collections
    /routes        REST API route modules
    /services      token, pdf (Puppeteer), docx, ai & job-match, completion, email, audit, storage, seed
    /utils         crypto, logger, errors

/shared            Shared TypeScript types, constants (36 palettes, 56 fonts, 24 extra sections), Zod schemas
```

---

## Quick Start

### 1. Prerequisites
- **Node.js** 18+ (tested with Node 22)
- **MongoDB** (local MongoDB Community Server or MongoDB Atlas free cluster)
- **Google Chrome / Chromium / Edge** (auto-detected for Puppeteer PDF export)

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy `.env.example` to `backend/.env` and update `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET`:
```bash
cp .env.example backend/.env
```
Optionally configure:
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`
- `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`, `LINKEDIN_CALLBACK_URL`
- `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS` (otherwise verification/reset links are logged in dev console)
- `OPENAI_API_KEY` (otherwise the built-in local career engine powers AI & job matching)
- `PUPPETEER_EXECUTABLE_PATH` (if Chrome/Edge is in a non-standard path)

### 4. Seed Categories, 100 Templates & Admin Account
```bash
npm run seed
```
Default bootstrap admin account (change immediately in production!):
- Email: `ADMIN_EMAIL` (default `admin@dysonway.app`)
- Password: `ADMIN_PASSWORD` (default `ChangeMe!Admin2026`)

### 5. Run Development Servers
In two terminals:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

### 6. Production Build
```bash
npm run build
```

---

## MongoDB Collections (15)
1. `Users`
2. `UserProfiles`
3. `Resumes`
4. `ResumeVersions`
5. `Templates`
6. `TemplateCategories`
7. `CustomThemes`
8. `UserFavorites`
9. `DownloadHistory`
10. `UploadedAssets`
11. `AIUsageLogs`
12. `JobDescriptions`
13. `Notifications`
14. `AdminSettings`
15. `AuditLogs`

---

## Google & LinkedIn OAuth Setup

### Google OAuth 2.0
1. Create an OAuth 2.0 Client ID in Google Cloud Console.
2. Authorized redirect URI: `http://localhost:5000/api/auth/google/callback` (replace host in production).
3. Add `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to `backend/.env`.

### LinkedIn OpenID Connect
1. Create an app in LinkedIn Developer Portal and enable **Sign In with LinkedIn using OpenID Connect**.
2. Redirect URL: `http://localhost:5000/api/auth/linkedin/callback`.
3. Add `LINKEDIN_CLIENT_ID` and `LINKEDIN_CLIENT_SECRET` to `backend/.env`.
4. Only authorized scopes (`openid profile email`) are requested; missing work history is filled manually.

---

## API Reference
See [API.md](./API.md) for the complete REST endpoint specification.
