import { useState } from "react";
import { motion } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Mail, ArrowRight, Search } from "lucide-react";
import { fadeUp, EASE } from "@/lib/motion";

// Hero with the primary "scan an email" entry point + floating sample-data cards.
export default function Hero({ hero, onScan, scanning, onCta }) {
  const [email, setEmail] = useState("");

  return (
    <section id="top" className="relative pt-36 md:pt-44 pb-24 overflow-hidden grid-lines">
      <div className="mx-auto max-w-7xl px-6 lg:px-10 grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7">
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="inline-flex items-center gap-2 border border-black/10 bg-surface px-3 py-1.5 rounded-full mb-8">
            <span className="h-1.5 w-1.5 rounded-full bg-ember" />
            <span className="font-display text-xs uppercase tracking-[0.2em] font-bold">{hero.badge}</span>
          </motion.div>

          <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="show" className="font-serif font-light text-5xl md:text-7xl tracking-tighter leading-[0.95]">
            {hero.title1}
            <br />
            <span className="font-serif-italic text-electric">{hero.titleItalic}</span> {hero.title2}
          </motion.h1>

          <motion.p variants={fadeUp} custom={2} initial="hidden" animate="show" className="mt-8 max-w-xl font-body text-lg text-slate2 leading-relaxed">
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
              <label htmlFor="hero-scan-email" className="sr-only">Email address to scan</label>
              <Input
                id="hero-scan-email"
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

          <motion.p variants={fadeUp} custom={4} initial="hidden" animate="show" className="mt-4 font-body text-sm text-slate2">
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
            transition={{ duration: 1.2, ease: EASE }}
            className="absolute inset-0 rounded-sm overflow-hidden border border-black/10"
          >
            <img
              src="https://images.pexels.com/photos/18785204/pexels-photo-18785204.jpeg"
              alt=""
              loading="eager"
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
