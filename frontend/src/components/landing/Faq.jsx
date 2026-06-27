import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Admin-editable FAQ. Questions come from server content.
export default function Faq({ faqs }) {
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
