// Static, presentational content for the landing page. Kept out of components so copy/data
// can be edited in one place (server-driven content overrides these defaults at runtime).
import { Mail, Eye, ShieldCheck } from "lucide-react";

export const NAV_LINKS = [
  { label: "How it works", href: "#how" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

export const STEPS = [
  { n: "01", icon: Mail, title: "Connect an inbox", body: "Point Continuum at one email or many. We gather what's already out there — signups, receipts, leaked credentials, and metadata trails." },
  { n: "02", icon: Eye, title: "See it, digested", body: "Everything resolves into a calm, readable map. No walls of data — just clear cards showing where you live online and what's exposed." },
  { n: "03", icon: ShieldCheck, title: "Take control", body: "Close gaps in a click. Revoke access, request deletions, and prevent leaks before they compromise you. Your footprint, shrinking on your terms." },
];

export const MARQUEE = [
  "Email exposure", "Linked accounts", "Breach history", "Location metadata",
  "Device trails", "Password reuse", "Public records", "Data broker listings",
];

// Fallback content rendered until GET /api/content resolves (admin-editable copy).
export const DEFAULT_CONTENT = {
  hero: {
    badge: "Private beta · 2026",
    title1: "Your digital footprint,",
    titleItalic: "unraveled",
    title2: "— and finally calm.",
    subtitle: "Continuum reads what's already exposed across your inbox and the open web, then lays it out as a simple, navigable continuum. No panic. No jargon. Just a clear view — and the controls to close every gap.",
    scanPlaceholder: "you@email.com",
    scanCta: "Scan my footprint",
  },
  pricing: { heading: "Pricing that scales with your footprint.", subheading: "Start free.", tiers: [] },
  faqs: [],
};
