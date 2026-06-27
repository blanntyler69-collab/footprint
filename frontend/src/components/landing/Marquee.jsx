import { MARQUEE } from "@/data/landing";

// Infinite editorial ribbon of data types (CSS animation, doubled list for seamless loop).
export default function Marquee() {
  return (
    <section className="py-12 border-t border-b border-black/10 bg-surface overflow-hidden" aria-hidden="true">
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
