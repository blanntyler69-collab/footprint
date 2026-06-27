import { motion } from "framer-motion";
import { Layers, Radar, MapPin, Lock } from "lucide-react";
import { fadeUp } from "@/lib/motion";

// Asymmetric bento grid of product features.
export default function Features() {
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
            <div className="mt-10 grid grid-cols-6 gap-2 items-end h-28" aria-hidden="true">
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
            <div className="flex-shrink-0" aria-hidden="true">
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
