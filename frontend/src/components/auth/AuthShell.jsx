import { Link } from "react-router-dom";
import { Fingerprint } from "lucide-react";
import GoogleButton from "@/components/auth/GoogleButton";

// Shared chrome for the auth pages (logo, card, Google button + divider, footer link).
// Keeps Login/Signup focused on just their form fields.
export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center px-6 py-12">
      <Link to="/" className="flex items-center gap-2 mb-10">
        <Fingerprint className="h-7 w-7 text-electric" strokeWidth={1.5} />
        <span className="font-display text-2xl font-semibold tracking-tight">Continuum</span>
      </Link>
      <div className="w-full max-w-md bg-surface border border-black/10 rounded-sm p-8 md:p-10">
        <h1 className="font-serif font-light text-4xl tracking-tight mb-2">{title}</h1>
        <p className="font-body text-slate2 mb-8">{subtitle}</p>

        <GoogleButton />
        <div className="flex items-center gap-4 my-6">
          <div className="h-px flex-1 bg-black/10" />
          <span className="font-display text-xs uppercase tracking-[0.2em] text-slate2">or</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        {children}

        <p className="font-body text-sm text-slate2 mt-6 text-center">{footer}</p>
      </div>
    </div>
  );
}
