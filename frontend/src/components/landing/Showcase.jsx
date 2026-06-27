import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import { fadeUp } from "@/lib/motion";

// "Data made calm" editorial showcase with abstract art + a testimonial.
export default function Showcase() {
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
          <img src="https://images.pexels.com/photos/7307672/pexels-photo-7307672.jpeg" alt="" loading="lazy" className="h-full w-full object-cover" />
          <div className="absolute bottom-5 left-5 right-5 bg-paper/90 backdrop-blur-md border border-black/10 rounded-sm p-5 flex items-center gap-4">
            <Sparkles className="h-5 w-5 text-electric flex-shrink-0" strokeWidth={1.5} />
            <p className="font-body text-sm text-ink">"It's the first time my online life didn't feel like a threat I was losing." — early beta tester</p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
