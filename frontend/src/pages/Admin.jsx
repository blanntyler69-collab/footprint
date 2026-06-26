import { useEffect, useState } from "react";
import { api, formatApiError } from "@/lib/api";
import AppHeader from "@/components/AppHeader";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Save, Plus, Trash2, Star } from "lucide-react";

function Field({ label, value, onChange, textarea, testid }) {
  return (
    <div>
      <label className="font-display text-xs uppercase tracking-[0.15em] font-bold text-slate2">{label}</label>
      {textarea ? (
        <Textarea
          data-testid={testid}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          className="mt-2 rounded-sm border-black/15 resize-none"
        />
      ) : (
        <Input
          data-testid={testid}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="mt-2 h-11 rounded-sm border-black/15"
        />
      )}
    </div>
  );
}

export default function Admin() {
  const [content, setContent] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/content").then(({ data }) => setContent(data)).catch(() => {});
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.put("/content", content);
      setContent(data);
      toast.success("Content saved — it's live on the site.");
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setSaving(false);
    }
  };

  const setHero = (k, v) => setContent({ ...content, hero: { ...content.hero, [k]: v } });
  const setPricingMeta = (k, v) => setContent({ ...content, pricing: { ...content.pricing, [k]: v } });

  const updateTier = (i, k, v) => {
    const tiers = [...content.pricing.tiers];
    tiers[i] = { ...tiers[i], [k]: v };
    setContent({ ...content, pricing: { ...content.pricing, tiers } });
  };
  const updateTierFeatures = (i, text) => updateTier(i, "features", text.split("\n").filter((x) => x.trim()));
  const addTier = () => {
    const tiers = [...content.pricing.tiers, { id: `tier_${Date.now()}`, name: "New tier", price: "$0", period: "/month", description: "", features: [], cta: "Get started", highlighted: false }];
    setContent({ ...content, pricing: { ...content.pricing, tiers } });
  };
  const removeTier = (i) => {
    const tiers = content.pricing.tiers.filter((_, idx) => idx !== i);
    setContent({ ...content, pricing: { ...content.pricing, tiers } });
  };
  const toggleHighlight = (i) => {
    const tiers = content.pricing.tiers.map((t, idx) => ({ ...t, highlighted: idx === i ? !t.highlighted : t.highlighted }));
    setContent({ ...content, pricing: { ...content.pricing, tiers } });
  };

  const updateFaq = (i, k, v) => {
    const faqs = [...content.faqs];
    faqs[i] = { ...faqs[i], [k]: v };
    setContent({ ...content, faqs });
  };
  const addFaq = () => setContent({ ...content, faqs: [...content.faqs, { q: "New question", a: "Answer" }] });
  const removeFaq = (i) => setContent({ ...content, faqs: content.faqs.filter((_, idx) => idx !== i) });

  if (!content) {
    return (
      <div className="min-h-screen bg-paper">
        <AppHeader />
        <div className="p-12 font-display text-sm uppercase tracking-[0.2em] text-slate2 animate-pulse">Loading…</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-6 lg:px-10 py-12">
        <div className="flex items-center justify-between mb-10">
          <div>
            <span className="font-display text-xs uppercase tracking-[0.2em] font-bold text-electric">Content editor</span>
            <h1 className="mt-2 font-serif font-light text-4xl tracking-tight">Edit your site.</h1>
          </div>
          <button
            onClick={save}
            data-testid="admin-save-button"
            disabled={saving}
            className="inline-flex items-center gap-2 font-display text-sm font-medium bg-ink text-paper px-6 py-3 rounded-sm hover:bg-electric transition-colors disabled:opacity-60"
          >
            <Save className="h-4 w-4" strokeWidth={1.5} /> {saving ? "Saving…" : "Save changes"}
          </button>
        </div>

        {/* Hero */}
        <section className="bg-surface border border-black/10 rounded-sm p-8 mb-8" data-testid="admin-hero-section">
          <h2 className="font-display text-xl font-medium mb-6">Hero</h2>
          <div className="grid sm:grid-cols-2 gap-5">
            <Field label="Badge" testid="admin-hero-badge" value={content.hero.badge} onChange={(v) => setHero("badge", v)} />
            <Field label="Scan CTA label" testid="admin-hero-scancta" value={content.hero.scanCta} onChange={(v) => setHero("scanCta", v)} />
            <Field label="Title line 1" testid="admin-hero-title1" value={content.hero.title1} onChange={(v) => setHero("title1", v)} />
            <Field label="Italic word" testid="admin-hero-italic" value={content.hero.titleItalic} onChange={(v) => setHero("titleItalic", v)} />
            <Field label="Title line 2" testid="admin-hero-title2" value={content.hero.title2} onChange={(v) => setHero("title2", v)} />
            <Field label="Scan placeholder" testid="admin-hero-placeholder" value={content.hero.scanPlaceholder} onChange={(v) => setHero("scanPlaceholder", v)} />
            <div className="sm:col-span-2">
              <Field label="Subtitle" testid="admin-hero-subtitle" textarea value={content.hero.subtitle} onChange={(v) => setHero("subtitle", v)} />
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="bg-surface border border-black/10 rounded-sm p-8 mb-8" data-testid="admin-pricing-section">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-medium">Pricing</h2>
            <button onClick={addTier} data-testid="admin-add-tier" className="inline-flex items-center gap-1.5 font-display text-sm text-electric">
              <Plus className="h-4 w-4" strokeWidth={1.5} /> Add tier
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-5 mb-8">
            <Field label="Section heading" testid="admin-pricing-heading" value={content.pricing.heading} onChange={(v) => setPricingMeta("heading", v)} />
            <Field label="Section subheading" testid="admin-pricing-subheading" value={content.pricing.subheading} onChange={(v) => setPricingMeta("subheading", v)} />
          </div>
          <div className="space-y-6">
            {content.pricing.tiers.map((t, i) => (
              <div key={t.id} className="border border-black/10 rounded-sm p-6" data-testid={`admin-tier-${i}`}>
                <div className="flex items-center justify-between mb-4">
                  <span className="font-display text-xs uppercase tracking-[0.15em] text-slate2">Tier {i + 1}</span>
                  <div className="flex items-center gap-3">
                    <button onClick={() => toggleHighlight(i)} data-testid={`admin-tier-highlight-${i}`} className={`inline-flex items-center gap-1 font-display text-xs ${t.highlighted ? "text-electric" : "text-slate2"}`}>
                      <Star className="h-4 w-4" strokeWidth={1.5} fill={t.highlighted ? "#1A44FF" : "none"} /> Featured
                    </button>
                    <button onClick={() => removeTier(i)} data-testid={`admin-tier-remove-${i}`} className="text-ember">
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                  <Field label="Name" testid={`admin-tier-name-${i}`} value={t.name} onChange={(v) => updateTier(i, "name", v)} />
                  <Field label="Price" testid={`admin-tier-price-${i}`} value={t.price} onChange={(v) => updateTier(i, "price", v)} />
                  <Field label="Period" testid={`admin-tier-period-${i}`} value={t.period} onChange={(v) => updateTier(i, "period", v)} />
                </div>
                <div className="mt-4">
                  <Field label="Description" testid={`admin-tier-desc-${i}`} value={t.description} onChange={(v) => updateTier(i, "description", v)} />
                </div>
                <div className="mt-4">
                  <Field label="CTA label" testid={`admin-tier-cta-${i}`} value={t.cta} onChange={(v) => updateTier(i, "cta", v)} />
                </div>
                <div className="mt-4">
                  <Field label="Features (one per line)" testid={`admin-tier-features-${i}`} textarea value={(t.features || []).join("\n")} onChange={(v) => updateTierFeatures(i, v)} />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="bg-surface border border-black/10 rounded-sm p-8" data-testid="admin-faq-section">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-xl font-medium">FAQ</h2>
            <button onClick={addFaq} data-testid="admin-add-faq" className="inline-flex items-center gap-1.5 font-display text-sm text-electric">
              <Plus className="h-4 w-4" strokeWidth={1.5} /> Add question
            </button>
          </div>
          <div className="space-y-5">
            {content.faqs.map((f, i) => (
              <div key={i} className="border border-black/10 rounded-sm p-6" data-testid={`admin-faq-${i}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-display text-xs uppercase tracking-[0.15em] text-slate2">Q{i + 1}</span>
                  <button onClick={() => removeFaq(i)} data-testid={`admin-faq-remove-${i}`} className="text-ember">
                    <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                  </button>
                </div>
                <Field label="Question" testid={`admin-faq-q-${i}`} value={f.q} onChange={(v) => updateFaq(i, "q", v)} />
                <div className="mt-4">
                  <Field label="Answer" testid={`admin-faq-a-${i}`} textarea value={f.a} onChange={(v) => updateFaq(i, "a", v)} />
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
