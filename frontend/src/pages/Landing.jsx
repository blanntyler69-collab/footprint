import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Mail,
  Eye,
  ShieldCheck,
  ArrowRight,
  Fingerprint,
  Layers,
  Radar,
  MapPin,
  Lock,
  Sparkles,
  Search,
  Check,
} from "lucide-react";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const REQ_API = `${BACKEND_URL}/api`;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

const NAV_LINKS = [
  { label: "How it works", href: "#how" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" },
];

function Nav({ onCta }) {
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-testid="site-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "backdrop-blur-xl bg-paper/80 border-b border-black/10" : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 flex items-center justify-between h-20">
        <a href="#top" data-testid="logo-link" className="flex items-center gap-2">
          <Fingerprint className="h-6 w-6 text-electric" strokeWidth={1.5} />
          <span className="font-display text-xl font-semibold tracking-tight">Continuum</span>
        </a>
        <nav className="hidden md:flex items-center gap-10">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              data-testid={`nav-${l.label.split(" ")[0].toLowerCase()}`}
              className="font-display text-sm text-slate2 hover:text-ink transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              data-testid="nav-dashboard-link"
              className="font-display text-sm font-medium bg-ink text-paper px-5 py-2.5 rounded-sm hover:bg-electric transition-colors duration-300"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" data-testid="nav-login-link" className="hidden sm:inline font-display text-sm text-slate2 hover:text-ink">
                Log in
              </Link>
              <button
                data-testid="nav-cta-button"
                onClick={onCta}
                className="font-display text-sm font-medium bg-ink text-paper px-5 py-2.5 rounded-sm hover:bg-electric transition-colors duration-300"
              >
                Request a Demo
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Hero({ hero, onScan, scanning, onCta }) {
  const [email, setEmail] = useState("");
  return (
    <section id="top" className="relative pt-36 md:pt-44 pb-24 overflow-hidden grid-lines">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            className="inline-flex items-center gap-2 border border-black/10 bg-surface px-3 py-1.5 rounded-full mb-8"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-ember" />
            <span className="font-display text-xs uppercase tracking-[0.2em] font-bold">{hero.badge}</span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            custom={1}
            initial="hidden"
            animate="show"
            className="font-serif font-light text-5xl md:text-7xl tracking-tighter leading-[0.95]"
          >
            {hero.title1}
            <br />
            <span className="font-serif-italic text-electric">{hero.titleItalic}</span> {hero.title2}
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={2}
            initial="hidden"
            animate="show"
            className="mt-8 max-w-xl font-body text-lg text-slate2 leading-relaxed"
          >
            {hero.subtitle}
          </motion.p>

          <motion.form
            variants={fadeUp}
            custom={3}
            initial="hidden"
            animate="show"
            onSubmit={(e) => {
              e.preventDefault();
              onScan(email);
            }}
            data-testid="hero-scan-form"
            className="mt-10 flex flex-col sm:flex-row gap-3 max-w-xl"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate2" strokeWidth={1.5} />
              <Input
                data-testid="hero-scan-input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={hero.scanPlaceholder}
                className="pl-11 h-14 rounded-sm border-black/15 bg-surface text-base"
              />
            </div>
            <button
              type="submit"
              data-testid="hero-scan-button"
              disabled={scanning}
              className="group inline-flex items-center justify-center gap-2 font-display text-sm font-medium bg-ink text-paper px-7 h-14 rounded-sm hover:bg-electric transition-colors duration-300 disabled:opacity-60"
            >
              {scanning ? "Scanning…" : hero.scanCta}
              {!scanning && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />}
            </button>
          </motion.form>
          <motion.p
            variants={fadeUp}
            custom={4}
            initial="hidden"
            animate="show"
            className="mt-4 font-body text-sm text-slate2"
          >
            Free instant scan. No signup required.{" "}
            <button onClick={onCta} data-testid="hero-demo-link" className="text-ink underline underline-offset-4 decoration-black/20 hover:decoration-electric">
              Or request a demo
            </button>
          </motion.p>
        </div>

        <div className="lg:col-span-5 relative h-[360px] md:h-[440px]">
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 rounded-sm overflow-hidden border border-black/10"
          >
            <img
              src="https://images.pexels.com/photos/18785204/pexels-photo-18785204.jpeg"
              alt="Calm water surface"
              className="h-full w-full object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="absolute top-6 -left-2 md:-left-10 w-52 bg-surface/90 backdrop-blur-md border border-black/10 p-4 rounded-sm shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
          >
            <div className="flex items-center gap-2 mb-2">
              <Mail className="h-4 w-4 text-electric" strokeWidth={1.5} />
              <span className="font-display text-xs uppercase tracking-[0.15em] font-bold">Exposure found</span>
            </div>
            <p className="font-body text-sm text-slate2">7 accounts linked to this address across 3 breaches.</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="absolute bottom-4 -right-2 md:-right-8 w-56 bg-surface/90 backdrop-blur-md border border-black/10 p-4 rounded-sm shadow-[0_8px_30px_rgba(0,0,0,0.06)]"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="font-display text-xs uppercase tracking-[0.15em] font-bold">Footprint</span>
              <span className="font-display text-xs text-ember font-bold">62</span>
            </div>
            <div className="space-y-2">
              <div className="h-2 bg-electric rounded-full w-[80%]" />
              <div className="h-2 bg-ink/70 rounded-full w-[55%]" />
              <div className="h-2 bg-ember rounded-full w-[35%]" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  { n: "01", icon: Mail, title: "Connect an inbox", body: "Point Continuum at one email or many. We gather what's already out there — signups, receipts, leaked credentials, and metadata trails." },
  { n: "02", icon: Eye, title: "See it, digested", body: "Everything resolves into a calm, readable map. No walls of data — just clear cards showing where you live online and what's exposed." },
  { n: "03", icon: ShieldCheck, title: "Take control", body: "Close gaps in a click. Revoke access, request deletions, and prevent leaks before they compromise you. Your footprint, shrinking on your terms." },
];

function HowItWorks() {
  return (
    <section id="how" className="relative py-24 md:py-32 border-t border-black/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <span className="font-display text-xs uppercase tracking-[0.2em] font-bold text-electric">The continuum</span>
          <h2 className="mt-4 font-serif font-light text-4xl md:text-5xl tracking-tight leading-tight">
            From scattered and scary to a <span className="font-serif-italic">simple line</span> you walk.
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-px bg-black/10 border border-black/10 rounded-sm overflow-hidden">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              variants={fadeUp}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "-80px" }}
              data-testid={`how-step-${i + 1}`}
              className="group bg-surface p-8 md:p-10 hover:bg-paper transition-colors duration-300"
            >
              <div className="flex items-center justify-between mb-8">
                <span className="font-serif text-5xl font-light text-black/15">{s.n}</span>
                <s.icon className="h-6 w-6 text-electric" strokeWidth={1.5} />
              </div>
              <h3 className="font-display text-xl font-medium mb-3">{s.title}</h3>
              <p className="font-body text-base text-slate2 leading-relaxed">{s.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="relative py-24 md:py-32 bg-surface-muted border-t border-black/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <span className="font-display text-xs uppercase tracking-[0.2em] font-bold text-electric">What you get</span>
          <h2 className="mt-4 font-serif font-light text-4xl md:text-5xl tracking-tight leading-tight">
            Built to make data feel <span className="font-serif-italic">human-sized.</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} data-testid="feature-visualization" className="md:col-span-7 bg-ink text-paper border border-black/10 rounded-sm p-8 md:p-12 relative overflow-hidden min-h-[320px] flex flex-col justify-between">
            <div>
              <Layers className="h-7 w-7 text-paper/80 mb-6" strokeWidth={1.5} />
              <h3 className="font-display text-2xl font-medium mb-3">Digestible visualization</h3>
              <p className="font-body text-paper/70 max-w-md leading-relaxed">Raw exposure becomes a quiet set of cards, bars, and timelines — so you understand your footprint in seconds, not spreadsheets.</p>
            </div>
            <div className="mt-10 grid grid-cols-6 gap-2 items-end h-28">
              {[40, 70, 30, 90, 55, 65].map((h, i) => (
                <div key={i} className="rounded-sm" style={{ height: `${h}%`, background: i % 3 === 0 ? "#1A44FF" : i % 3 === 1 ? "#F7F7F5" : "#E05D3A" }} />
              ))}
            </div>
          </motion.div>
          <motion.div variants={fadeUp} custom={1} initial="hidden" whileInView="show" viewport={{ once: true }} data-testid="feature-metadata" className="md:col-span-5 bg-surface border border-black/10 rounded-sm p-8 md:p-10 hover:-translate-y-1 transition-transform duration-300">
            <MapPin className="h-7 w-7 text-electric mb-6" strokeWidth={1.5} />
            <h3 className="font-display text-2xl font-medium mb-3">Metadata mapping</h3>
            <p className="font-body text-slate2 leading-relaxed">Hidden trails — devices, locations, timestamps, linked identities — mapped into one coherent picture you actually own.</p>
          </motion.div>
          <motion.div variants={fadeUp} custom={2} initial="hidden" whileInView="show" viewport={{ once: true }} data-testid="feature-leak" className="md:col-span-5 bg-surface border border-black/10 rounded-sm p-8 md:p-10 hover:-translate-y-1 transition-transform duration-300">
            <Lock className="h-7 w-7 text-ember mb-6" strokeWidth={1.5} />
            <h3 className="font-display text-2xl font-medium mb-3">Leak prevention</h3>
            <p className="font-body text-slate2 leading-relaxed">Catch compromises early. Continuum flags re-used passwords, stale access, and fresh breaches — and walks you through closing them.</p>
          </motion.div>
          <motion.div variants={fadeUp} custom={3} initial="hidden" whileInView="show" viewport={{ once: true }} data-testid="feature-monitoring" className="md:col-span-7 bg-surface border border-black/10 rounded-sm p-8 md:p-10 flex flex-col md:flex-row md:items-center gap-8 hover:-translate-y-1 transition-transform duration-300">
            <div className="flex-1">
              <Radar className="h-7 w-7 text-electric mb-6" strokeWidth={1.5} />
              <h3 className="font-display text-2xl font-medium mb-3">Always-on radar</h3>
              <p className="font-body text-slate2 leading-relaxed">We keep watching after the first scan. New exposure surfaces as a calm notification, never a 2am scare.</p>
            </div>
            <div className="flex-shrink-0">
              <div className="relative h-28 w-28">
                <div className="absolute inset-0 rounded-full border border-black/10" />
                <div className="absolute inset-4 rounded-full border border-black/10" />
                <div className="absolute inset-8 rounded-full border border-electric" />
                <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ember" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Showcase() {
  return (
    <section id="showcase" className="relative py-24 md:py-32 border-t border-black/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-12 gap-12 items-center">
        <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="lg:col-span-5">
          <span className="font-display text-xs uppercase tracking-[0.2em] font-bold text-electric">Data made calm</span>
          <h2 className="mt-4 font-serif font-light text-4xl md:text-5xl tracking-tight leading-tight">
            The same data.<br /><span className="font-serif-italic">A completely different feeling.</span>
          </h2>
          <p className="mt-6 font-body text-lg text-slate2 leading-relaxed">Most tools hand you a wall of red alerts. Continuum reframes the exact same information as a continuum you can read left to right — from what's exposed, to what's understood, to what's resolved.</p>
          <div className="mt-8 flex gap-8">
            <div><div className="font-serif text-4xl font-light">3 min</div><p className="font-body text-sm text-slate2 mt-1">to first clear picture</p></div>
            <div><div className="font-serif text-4xl font-light text-electric">0</div><p className="font-body text-sm text-slate2 mt-1">spreadsheets required</p></div>
          </div>
        </motion.div>
        <motion.div variants={fadeUp} custom={1} initial="hidden" whileInView="show" viewport={{ once: true }} className="lg:col-span-7 relative h-[380px] rounded-sm overflow-hidden border border-black/10">
          <img src="https://images.pexels.com/photos/7307672/pexels-photo-7307672.jpeg" alt="Minimalist geometric data art" className="h-full w-full object-cover" />
          <div className="absolute bottom-5 left-5 right-5 bg-paper/90 backdrop-blur-md border border-black/10 rounded-sm p-5 flex items-center gap-4">
            <Sparkles className="h-5 w-5 text-electric flex-shrink-0" strokeWidth={1.5} />
            <p className="font-body text-sm text-ink">"It's the first time my online life didn't feel like a threat I was losing." — early beta tester</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Pricing({ pricing, onCta }) {
  return (
    <section id="pricing" className="relative py-24 md:py-32 bg-surface-muted border-t border-black/10">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="max-w-2xl mb-16">
          <span className="font-display text-xs uppercase tracking-[0.2em] font-bold text-electric">Pricing</span>
          <h2 className="mt-4 font-serif font-light text-4xl md:text-5xl tracking-tight leading-tight">{pricing.heading}</h2>
          <p className="mt-4 font-body text-lg text-slate2">{pricing.subheading}</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {pricing.tiers.map((t, i) => (
            <motion.div
              key={t.id || i}
              variants={fadeUp}
              custom={i}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              data-testid={`pricing-tier-${i}`}
              className={`rounded-sm p-8 flex flex-col border ${t.highlighted ? "bg-ink text-paper border-ink" : "bg-surface border-black/10"}`}
            >
              {t.highlighted && (
                <span className="font-display text-[10px] uppercase tracking-[0.2em] font-bold text-electric mb-4">Most popular</span>
              )}
              <h3 className="font-display text-xl font-medium">{t.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="font-serif text-5xl font-light">{t.price}</span>
                <span className={`font-body text-sm ${t.highlighted ? "text-paper/60" : "text-slate2"}`}>{t.period}</span>
              </div>
              <p className={`mt-4 font-body text-sm leading-relaxed ${t.highlighted ? "text-paper/70" : "text-slate2"}`}>{t.description}</p>
              <ul className="mt-6 space-y-3 flex-1">
                {(t.features || []).map((f, fi) => (
                  <li key={fi} className="flex items-start gap-2.5">
                    <Check className={`h-4 w-4 mt-0.5 flex-shrink-0 ${t.highlighted ? "text-electric" : "text-electric"}`} strokeWidth={2} />
                    <span className={`font-body text-sm ${t.highlighted ? "text-paper/90" : "text-ink"}`}>{f}</span>
                  </li>
                ))}
              </ul>
              <button
                onClick={onCta}
                data-testid={`pricing-cta-${i}`}
                className={`mt-8 font-display text-sm font-medium px-6 py-3 rounded-sm transition-colors duration-300 ${
                  t.highlighted ? "bg-paper text-ink hover:bg-electric hover:text-paper" : "bg-ink text-paper hover:bg-electric"
                }`}
              >
                {t.cta}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const MARQUEE = ["Email exposure", "Linked accounts", "Breach history", "Location metadata", "Device trails", "Password reuse", "Public records", "Data broker listings"];

function Marquee() {
  return (
    <section className="py-12 border-t border-b border-black/10 bg-surface overflow-hidden">
      <div className="flex whitespace-nowrap animate-marquee">
        {[...MARQUEE, ...MARQUEE].map((t, i) => (
          <span key={i} className="font-serif text-3xl md:text-4xl font-light italic text-ink/30 mx-8 flex items-center gap-8">
            {t}
            <span className="h-1.5 w-1.5 rounded-full bg-ember not-italic" />
          </span>
        ))}
      </div>
    </section>
  );
}

function FAQ({ faqs }) {
  return (
    <section id="faq" className="relative py-24 md:py-32 border-t border-black/10">
      <div className="mx-auto max-w-3xl px-6 lg:px-10">
        <span className="font-display text-xs uppercase tracking-[0.2em] font-bold text-electric">Questions</span>
        <h2 className="mt-4 mb-12 font-serif font-light text-4xl md:text-5xl tracking-tight">Good to know.</h2>
        <Accordion type="single" collapsible data-testid="faq-accordion" className="w-full">
          {faqs.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`} data-testid={`faq-item-${i}`} className="border-b border-black/10">
              <AccordionTrigger className="font-display text-lg font-medium text-left hover:no-underline py-6">{f.q}</AccordionTrigger>
              <AccordionContent className="font-body text-base text-slate2 leading-relaxed pb-6">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function FooterCapture() {
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Please add your name and email.");
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${REQ_API}/demo-requests`, form);
      setDone(true);
      toast.success("Request received — we'll be in touch soon.");
      setForm({ name: "", email: "", company: "", message: "" });
    } catch (err) {
      toast.error(formatApiError(err?.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer id="request-demo" className="relative bg-ink text-paper pt-24 md:pt-32 pb-12">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-12 gap-16">
        <div className="lg:col-span-5">
          <h2 className="font-serif font-light text-4xl md:text-5xl tracking-tight leading-tight">
            See your footprint,<br /><span className="font-serif-italic text-electric">calmly.</span>
          </h2>
          <p className="mt-6 font-body text-paper/70 max-w-md leading-relaxed">Request a demo and join the private beta. We'll walk you through your own exposure and show you exactly how Continuum makes it manageable.</p>
          <div className="mt-10 flex items-center gap-2">
            <Fingerprint className="h-5 w-5 text-electric" strokeWidth={1.5} />
            <span className="font-display text-lg font-semibold">Continuum</span>
          </div>
        </div>
        <div className="lg:col-span-7">
          {done ? (
            <div data-testid="form-success" className="border border-paper/20 rounded-sm p-10 flex flex-col items-start">
              <ShieldCheck className="h-10 w-10 text-electric mb-4" strokeWidth={1.5} />
              <h3 className="font-display text-2xl font-medium mb-2">You're on the list.</h3>
              <p className="font-body text-paper/70">Thanks for requesting a demo. Keep an eye on your inbox — we'll reach out shortly.</p>
              <button data-testid="form-reset-button" onClick={() => setDone(false)} className="mt-6 font-display text-sm underline underline-offset-4 text-paper/80 hover:text-paper">Submit another request</button>
            </div>
          ) : (
            <form onSubmit={submit} data-testid="demo-request-form" className="grid sm:grid-cols-2 gap-5">
              <div className="sm:col-span-1">
                <label className="font-display text-xs uppercase tracking-[0.2em] font-bold text-paper/60">Name</label>
                <Input data-testid="form-name-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Jane Doe" className="mt-2 bg-transparent border-0 border-b border-paper/25 rounded-none px-0 text-paper placeholder:text-paper/30 focus-visible:ring-0 focus-visible:border-electric" />
              </div>
              <div className="sm:col-span-1">
                <label className="font-display text-xs uppercase tracking-[0.2em] font-bold text-paper/60">Email</label>
                <Input data-testid="form-email-input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="jane@company.com" className="mt-2 bg-transparent border-0 border-b border-paper/25 rounded-none px-0 text-paper placeholder:text-paper/30 focus-visible:ring-0 focus-visible:border-electric" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-display text-xs uppercase tracking-[0.2em] font-bold text-paper/60">Company <span className="text-paper/30 normal-case tracking-normal">(optional)</span></label>
                <Input data-testid="form-company-input" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Acme Inc." className="mt-2 bg-transparent border-0 border-b border-paper/25 rounded-none px-0 text-paper placeholder:text-paper/30 focus-visible:ring-0 focus-visible:border-electric" />
              </div>
              <div className="sm:col-span-2">
                <label className="font-display text-xs uppercase tracking-[0.2em] font-bold text-paper/60">What do you want to protect? <span className="text-paper/30 normal-case tracking-normal">(optional)</span></label>
                <Textarea data-testid="form-message-input" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="A few emails, my family's accounts, my company's exposure..." rows={3} className="mt-2 bg-transparent border border-paper/25 rounded-sm text-paper placeholder:text-paper/30 focus-visible:ring-0 focus-visible:border-electric resize-none" />
              </div>
              <div className="sm:col-span-2">
                <button type="submit" data-testid="form-submit-button" disabled={loading} className="group inline-flex items-center gap-2 font-display text-sm font-medium bg-paper text-ink px-7 py-4 rounded-sm hover:bg-electric hover:text-paper transition-colors duration-300 disabled:opacity-60">
                  {loading ? "Sending..." : "Request a Demo"}
                  {!loading && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-6 lg:px-10 mt-20 pt-8 border-t border-paper/15 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="font-body text-sm text-paper/50">© 2026 Continuum. Your digital footprint. Clear, calm, controlled.</p>
        <div className="flex gap-8">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href} className="font-display text-sm text-paper/60 hover:text-paper transition-colors">{l.label}</a>
          ))}
        </div>
      </div>
    </footer>
  );
}

const DEFAULT_CONTENT = {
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

export default function Landing() {
  const navigate = useNavigate();
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    api.get("/content").then(({ data }) => setContent({ ...DEFAULT_CONTENT, ...data })).catch(() => {});
  }, []);

  const scrollToForm = () => {
    const el = document.getElementById("request-demo");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleScan = async (email) => {
    if (!email || !email.trim()) {
      toast.error("Enter an email to scan.");
      return;
    }
    setScanning(true);
    try {
      const { data } = await api.post("/scan", { email });
      navigate(`/results/${data.scan_id}`);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="relative bg-paper min-h-screen overflow-x-hidden">
      <div className="paper-texture fixed inset-0 z-0" />
      <div className="relative z-10">
        <Nav onCta={scrollToForm} />
        <Hero hero={content.hero} onScan={handleScan} scanning={scanning} onCta={scrollToForm} />
        <HowItWorks />
        <Features />
        <Showcase />
        <Pricing pricing={content.pricing} onCta={scrollToForm} />
        <Marquee />
        <FAQ faqs={content.faqs} />
        <FooterCapture />
      </div>
    </div>
  );
}
