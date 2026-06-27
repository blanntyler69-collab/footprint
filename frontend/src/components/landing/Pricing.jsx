import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { fadeUp } from "@/lib/motion";

// Admin-editable pricing grid. Tiers come from server content.
export default function Pricing({ pricing, onCta }) {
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
                    <Check className="h-4 w-4 mt-0.5 flex-shrink-0 text-electric" strokeWidth={2} />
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
