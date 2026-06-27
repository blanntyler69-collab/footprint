import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Fingerprint } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { NAV_LINKS } from "@/data/landing";

// Sticky glass nav. Becomes opaque/blurred after scroll; swaps CTA based on auth state.
export default function Nav({ onCta }) {
  const [scrolled, setScrolled] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-testid="site-header"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "backdrop-blur-xl bg-paper/80 border-b border-black/10" : "bg-transparent"
      }`}
    >
      <div className="mx-auto max-w-7xl px-6 lg:px-10 flex items-center justify-between h-20">
        <a href="#top" data-testid="logo-link" className="flex items-center gap-2">
          <Fingerprint className="h-6 w-6 text-electric" strokeWidth={1.5} />
          <span className="font-display text-xl font-semibold tracking-tight">Continuum</span>
        </a>
        <nav className="hidden md:flex items-center gap-10" aria-label="Primary">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              data-testid={`nav-${l.label.split(" ")[0].toLowerCase()}`}
              className="font-display text-sm text-slate2 hover:text-ink transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <Link
              to="/dashboard"
              data-testid="nav-dashboard-link"
              className="font-display text-sm font-medium bg-ink text-paper px-5 py-2.5 rounded-sm hover:bg-electric transition-colors duration-300"
            >
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" data-testid="nav-login-link" className="hidden sm:inline font-display text-sm text-slate2 hover:text-ink">
                Log in
              </Link>
              <button
                data-testid="nav-cta-button"
                onClick={onCta}
                className="font-display text-sm font-medium bg-ink text-paper px-5 py-2.5 rounded-sm hover:bg-electric transition-colors duration-300"
              >
                Request a Demo
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
