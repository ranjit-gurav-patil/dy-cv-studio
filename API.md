# Dysonway CV Studio — REST API Documentation

Base URL: `http://localhost:5000/api`

Authentication uses short-lived JWT access tokens (`Authorization: Bearer <token>` or HttpOnly `dy_access` cookie) paired with rotating HttpOnly `dy_refresh` cookies.

## Health
- `GET /health` — Service & MongoDB connection status.

## Authentication (`/api/auth`)
- `POST /auth/register` — Register new user account & initialize empty Master Profile.
- `POST /auth/login` — Email/password login; issues access & refresh tokens.
- `POST /auth/logout` — Revokes refresh session & clears cookies.
- `POST /auth/refresh` — Rotates refresh token & issues fresh access token.
- `POST /auth/forgot-password` — Sends password reset link (enumeration-safe).
- `POST /auth/reset-password` — Resets password & revokes all sessions.
- `POST|GET /auth/verify-email` — Confirms email verification token.
- `GET /auth/me` — Current user, active session count, login history.
- `DELETE /auth/account` — Permanently deletes account & all owned data.
- `GET /auth/oauth/status` — Reports whether Google/LinkedIn OAuth credentials are configured.
- `GET /auth/google` & `GET /auth/google/callback` — Google OAuth 2.0 flow.
- `GET /auth/linkedin` & `GET /auth/linkedin/callback` — LinkedIn OpenID Connect flow.

## Master Profile (`/api/profile`) — Auth Required
- `GET /profile` — Returns profile + completion breakdown & recommendations.
- `PUT /profile` / `PATCH /profile` — Updates any profile section & recalculates completion.
- `DELETE /profile` — Clears repeatable profile entries.
- `POST /profile/import` — Merges or replaces profile from JSON backup (`{ data, mode }`).

## Resumes & Versions (`/api/resumes`) — Auth Required
- `GET /resumes` — Lists user's saved CVs.
- `POST /resumes` — Creates a CV from master profile snapshot + chosen template design.
- `GET /resumes/:id` — Gets a single owned CV.
- `PUT /resumes/:id` — Updates title, templateId, content snapshot, and/or design config.
- `DELETE /resumes/:id` — Soft-deletes a CV (master profile unaffected).
- `POST /resumes/:id/duplicate` — Duplicates a CV.
- `POST /resumes/:id/version` — Creates a version snapshot.
- `GET /resumes/:id/versions` — Lists version history.
- `POST /resumes/:id/versions/:versionId/restore` — Restores a previous snapshot.

## Templates (`/api/templates`)
- `GET /templates` — Lists active templates (`?q=&category=&industry=&level=&ats=&sort=`).
- `GET /templates/categories` — Lists active template categories.
- `GET /templates/featured` — Lists featured templates.
- `GET /templates/:id` — Fetches template by `templateId` or `slug`.
- `GET /templates/favorites/mine` — *(Auth)* Lists user's favorited template IDs.
- `POST /templates/favorites/:templateId` — *(Auth)* Toggles favorite status.

## Custom Themes (`/api/themes`) — Auth Required
- `GET /themes` — Lists saved personal design presets.
- `POST /themes` — Saves a design preset.
- `PUT /themes/:id` — Updates a preset.
- `DELETE /themes/:id` — Deletes a preset.

## Exports (`/api/export`) — Auth Required
- `POST /export/pdf` — Generates watermark-free PDF via Puppeteer (`{ resumeId, html, css, fontLinks, paperSize, title, pageRanges }`).
- `POST /export/docx` — Generates editable Word `.docx` (`{ resumeId }` or `{ resumeData }`).
- `GET /export/history` — Lists user's download history.

## AI Career Assistant & Job Matching (`/api/ai`) — Auth Required
- `POST /ai/improve-summary` — Polishes summary text (zero fabrication).
- `POST /ai/improve-experience` — Polishes experience bullet with action verbs.
- `POST /ai/suggest-skills` — Surfaces skills detected directly inside user's profile text.
- `POST /ai/analyze-resume` — Returns ATS readiness score & actionable checks.
- `POST /ai/job-match` — Extracts JD keywords & computes transparent verified match score.
- `GET /ai/job-matches` — Lists saved job match analyses.

## Uploads (`/api/uploads`) — Auth Required
- `POST /uploads` — Multipart file upload (JPEG, PNG, WEBP, GIF, PDF up to `MAX_UPLOAD_MB`).

## Admin (`/api/admin`) — Admin RBAC Required
*(No private user CV content payloads are exposed.)*
- `GET /admin/announcements/public` — Public global announcements.
- `GET /admin/dashboard` — Aggregate platform analytics & popular templates.
- `GET /admin/users` — Paginated user listing (`?page=&limit=&q=&status=`).
- `PATCH /admin/users/:id/status` — Suspend or activate a user account.
- `GET|POST /admin/templates`, `PUT|DELETE /admin/templates/:id` — Template CRUD.
- `GET|POST /admin/categories`, `PUT|DELETE /admin/categories/:id` — Category CRUD.
- `GET /admin/audit-logs` — Paginated security & admin audit trail.
- `GET|PUT /admin/settings` — Feature toggles & platform config.
- `POST /admin/announcements` — Publish global announcement.
