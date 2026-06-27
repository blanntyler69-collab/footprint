import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Fingerprint, ShieldCheck, ArrowRight } from "lucide-react";
import { api, formatApiError } from "@/lib/api";
import { NAV_LINKS } from "@/data/landing";

const EMPTY = { name: "", email: "", company: "", message: "" };

// Dark footer with the "Request a Demo" capture form (also serves as site footer/links).
export default function DemoRequestForm() {
  const [form, setForm] = useState(EMPTY);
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
      await api.post("/demo-requests", form);
      setDone(true);
      toast.success("Request received — we'll be in touch soon.");
      setForm(EMPTY);
    } catch (err) {
      toast.error(formatApiError(err?.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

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
                <label htmlFor="demo-name" className="font-display text-xs uppercase tracking-[0.2em] font-bold text-paper/60">Name</label>
                <Input id="demo-name" data-testid="form-name-input" value={form.name} onChange={set("name")} placeholder="Jane Doe" className="mt-2 bg-transparent border-0 border-b border-paper/25 rounded-none px-0 text-paper placeholder:text-paper/30 focus-visible:ring-0 focus-visible:border-electric" />
              </div>
              <div className="sm:col-span-1">
                <label htmlFor="demo-email" className="font-display text-xs uppercase tracking-[0.2em] font-bold text-paper/60">Email</label>
                <Input id="demo-email" data-testid="form-email-input" type="email" value={form.email} onChange={set("email")} placeholder="jane@company.com" className="mt-2 bg-transparent border-0 border-b border-paper/25 rounded-none px-0 text-paper placeholder:text-paper/30 focus-visible:ring-0 focus-visible:border-electric" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="demo-company" className="font-display text-xs uppercase tracking-[0.2em] font-bold text-paper/60">Company <span className="text-paper/30 normal-case tracking-normal">(optional)</span></label>
                <Input id="demo-company" data-testid="form-company-input" value={form.company} onChange={set("company")} placeholder="Acme Inc." className="mt-2 bg-transparent border-0 border-b border-paper/25 rounded-none px-0 text-paper placeholder:text-paper/30 focus-visible:ring-0 focus-visible:border-electric" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="demo-message" className="font-display text-xs uppercase tracking-[0.2em] font-bold text-paper/60">What do you want to protect? <span className="text-paper/30 normal-case tracking-normal">(optional)</span></label>
                <Textarea id="demo-message" data-testid="form-message-input" value={form.message} onChange={set("message")} placeholder="A few emails, my family's accounts, my company's exposure..." rows={3} className="mt-2 bg-transparent border border-paper/25 rounded-sm text-paper placeholder:text-paper/30 focus-visible:ring-0 focus-visible:border-electric resize-none" />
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
