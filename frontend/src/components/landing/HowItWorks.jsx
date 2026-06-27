import { motion } from "framer-motion";
import { fadeUp } from "@/lib/motion";
import { STEPS } from "@/data/landing";

// "The continuum" — three-step explainer of the product flow.
export default function HowItWorks() {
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
