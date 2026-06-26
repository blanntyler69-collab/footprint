import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/lib/api";
import { GoogleButton } from "@/pages/Login";
import { Input } from "@/components/ui/input";
import { Fingerprint, ArrowRight } from "lucide-react";

export default function Signup() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
  }, [user, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/dashboard");
    } catch (err) {
      setError(formatApiError(err.response?.data?.detail));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col items-center justify-center px-6 py-12">
      <Link to="/" className="flex items-center gap-2 mb-10">
        <Fingerprint className="h-7 w-7 text-electric" strokeWidth={1.5} />
        <span className="font-display text-2xl font-semibold tracking-tight">Continuum</span>
      </Link>
      <div className="w-full max-w-md bg-surface border border-black/10 rounded-sm p-8 md:p-10">
        <h1 className="font-serif font-light text-4xl tracking-tight mb-2">Create your account.</h1>
        <p className="font-body text-slate2 mb-8">Save your scans and turn on monitoring.</p>

        <GoogleButton />
        <div className="flex items-center gap-4 my-6">
          <div className="h-px flex-1 bg-black/10" />
          <span className="font-display text-xs uppercase tracking-[0.2em] text-slate2">or</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        <form onSubmit={submit} data-testid="signup-form" className="space-y-4">
          <Input
            data-testid="signup-name-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="h-12 rounded-sm border-black/15"
          />
          <Input
            data-testid="signup-email-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="h-12 rounded-sm border-black/15"
          />
          <Input
            data-testid="signup-password-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min 6 characters)"
            className="h-12 rounded-sm border-black/15"
          />
          {error && <p data-testid="signup-error" className="font-body text-sm text-ember">{error}</p>}
          <button
            type="submit"
            data-testid="signup-submit-button"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 font-display text-sm font-medium bg-ink text-paper h-12 rounded-sm hover:bg-electric transition-colors disabled:opacity-60"
          >
            {loading ? "Creating…" : "Create account"}
            {!loading && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </form>
        <p className="font-body text-sm text-slate2 mt-6 text-center">
          Already have an account?{" "}
          <Link to="/login" data-testid="signup-to-login" className="text-electric underline underline-offset-4">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
