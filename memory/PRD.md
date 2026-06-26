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

## Backlog
- P1: Real email-analysis integration (the actual footprint scan) — APIs TBD (e.g., HaveIBeenPwned, data-broker opt-out, OAuth inbox metadata).
- P1: Interactive "scan my email" demo / dashboard view of the visualization.
- P2: Admin view for demo requests, email notifications on new request (Resend/SendGrid).
- P2: Analytics, SEO/meta/OG tags, legal pages.

## Next Tasks
- Decide data sources for the real footprint scan and wire the dashboard.
