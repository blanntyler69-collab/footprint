# Continuum — Product Requirements (PRD)

## Original Problem Statement
Build a landing page for a software that visualizes a person's digital footprint and data/metadata. It reads what's already exposed from one or more emails and presents it in a digestible way so users can prevent leakage/compromise. Goal: make data feel calm and navigable — "a simple continuum" — instead of scary.

## User Choices
- Scope: Landing page + email/waitlist capture
- Visual style: Editorial & bold
- Brand name + tagline: invented → **Continuum — "Your digital footprint. Clear, calm, controlled."**
- Primary CTA: "Request a Demo"
- Email-analysis integration: planned for later (not built yet)

## Architecture
- Frontend: React (CRA + Craco) + Tailwind, framer-motion, shadcn/ui, sonner, lucide-react. Single landing page at `/app/frontend/src/pages/Landing.jsx`.
- Backend: FastAPI + Motor (MongoDB). Routes under `/api`.
- DB: MongoDB collection `demo_requests`.

## User Personas
- Privacy-conscious individuals overwhelmed by online exposure.
- Families/professionals wanting a calm, actionable view of their footprint.

## Core Requirements (static)
- Editorial, calm, trustworthy landing experience.
- Capture demo/waitlist requests (name, email, optional company + message).

## Implemented (2026-06-26)
- Full editorial landing page: sticky glass nav, hero (calm-water visual + floating data cards), How-it-works continuum (3 steps), Features bento grid, "data made calm" Showcase, scrolling data-type marquee, FAQ accordion, dark footer with embedded Request-a-Demo form.
- Backend `POST /api/demo-requests` (validates email) + `GET /api/demo-requests`; persists to MongoDB. API returns clean `id` (no ObjectId leak).
- Verified: frontend 100% (CTAs scroll-to-form, validation toast, successful submit → success state + toast, FAQ accordion). Backend POST/GET working.

## Implemented (2026-06-26 — Phase 2)
- Footprint scan + dashboard with realistic SIMULATED data (deterministic per email): exposure score, breaches, linked accounts, data-broker listings, metadata trail, calm clean-up recommendations. Public scan (no login) + shareable /results/:id.
- Auth: email/password (bcrypt + opaque session-token httpOnly cookie) AND Emergent Google login. Unified `users` collection with `role`. Seeded admin.
- User dashboard (/dashboard) to run scans and view saved scans; protected routes.
- Editable Pricing section (3 tiers) on landing.
- Admin content editor (/admin, admin-only) to edit hero text, pricing tiers, and FAQ — saved to DB, live on site via GET/PUT /api/content.
- Verified: backend 17/17 pytest, frontend 9/9 Playwright flows. No critical issues.

## Backlog
- P1: Wire REAL data sources to replace simulation — HaveIBeenPwned (paid key), data-broker opt-out APIs, Gmail OAuth inbox metadata.
- P2: Results page should re-fetch on login so the "Save my footprint" CTA hides (minor UX).
- P2: Rate-limit/TTL anonymous scans; email notifications on new demo request (Resend); analytics, SEO/OG tags, legal pages.

## Next Tasks
- Choose first real data source (recommend HaveIBeenPwned for breaches) and swap generate_footprint for live calls behind the same scan API.
