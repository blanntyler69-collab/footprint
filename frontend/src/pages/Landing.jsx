import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { api, formatApiError } from "@/lib/api";
import { DEFAULT_CONTENT } from "@/data/landing";
import Nav from "@/components/landing/Nav";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Features from "@/components/landing/Features";
import Showcase from "@/components/landing/Showcase";
import Pricing from "@/components/landing/Pricing";
import Marquee from "@/components/landing/Marquee";
import Faq from "@/components/landing/Faq";
import DemoRequestForm from "@/components/landing/DemoRequestForm";

// Landing page = thin orchestrator. Each section is its own module under components/landing.
// Editable copy (hero/pricing/faqs) is fetched from the server and overlaid on DEFAULT_CONTENT.
export default function Landing() {
  const navigate = useNavigate();
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    api
      .get("/content")
      .then(({ data }) => setContent({ ...DEFAULT_CONTENT, ...data }))
      .catch(() => {});
  }, []);

  const scrollToForm = () => {
    document.getElementById("request-demo")?.scrollIntoView({ behavior: "smooth" });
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
      {/* Fixed paper grain layer for tactile warmth across the whole page. */}
      <div className="paper-texture fixed inset-0 z-0" aria-hidden="true" />
      <div className="relative z-10">
        <Nav onCta={scrollToForm} />
        <main>
          <Hero hero={content.hero} onScan={handleScan} scanning={scanning} onCta={scrollToForm} />
          <HowItWorks />
          <Features />
          <Showcase />
          <Pricing pricing={content.pricing} onCta={scrollToForm} />
          <Marquee />
          <Faq faqs={content.faqs} />
        </main>
        <DemoRequestForm />
      </div>
    </div>
  );
}
