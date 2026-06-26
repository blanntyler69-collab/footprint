import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Fingerprint, ArrowRight } from "lucide-react";

function GoogleButton() {
  const handleGoogle = () => {
    // REMINDER: DO NOT HARDCODE THE URL, OR ADD ANY FALLBACKS OR REDIRECT URLS, THIS BREAKS THE AUTH
    const redirectUrl = window.location.origin + "/dashboard";
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirectUrl)}`;
  };
  return (
    <button
      type="button"
      onClick={handleGoogle}
      data-testid="google-auth-button"
      className="w-full flex items-center justify-center gap-3 border border-black/15 rounded-sm h-12 font-display text-sm font-medium hover:bg-surface-muted transition-colors"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
      </svg>
      Continue with Google
    </button>
  );
}

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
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
      await login(email, password);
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
        <h1 className="font-serif font-light text-4xl tracking-tight mb-2">Welcome back.</h1>
        <p className="font-body text-slate2 mb-8">Log in to your calm dashboard.</p>

        <GoogleButton />
        <div className="flex items-center gap-4 my-6">
          <div className="h-px flex-1 bg-black/10" />
          <span className="font-display text-xs uppercase tracking-[0.2em] text-slate2">or</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        <form onSubmit={submit} data-testid="login-form" className="space-y-4">
          <Input
            data-testid="login-email-input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="h-12 rounded-sm border-black/15"
          />
          <Input
            data-testid="login-password-input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="h-12 rounded-sm border-black/15"
          />
          {error && <p data-testid="login-error" className="font-body text-sm text-ember">{error}</p>}
          <button
            type="submit"
            data-testid="login-submit-button"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 font-display text-sm font-medium bg-ink text-paper h-12 rounded-sm hover:bg-electric transition-colors disabled:opacity-60"
          >
            {loading ? "Logging in…" : "Log in"}
            {!loading && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
          </button>
        </form>
        <p className="font-body text-sm text-slate2 mt-6 text-center">
          New here?{" "}
          <Link to="/signup" data-testid="login-to-signup" className="text-electric underline underline-offset-4">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export { GoogleButton };
