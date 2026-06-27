import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/lib/api";
import AuthShell from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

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
    <AuthShell
      title="Welcome back."
      subtitle="Log in to your calm dashboard."
      footer={
        <>
          New here?{" "}
          <Link to="/signup" data-testid="login-to-signup" className="text-electric underline underline-offset-4">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} data-testid="login-form" className="space-y-4">
        <div>
          <label htmlFor="login-email" className="sr-only">Email</label>
          <Input id="login-email" data-testid="login-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="h-12 rounded-sm border-black/15" />
        </div>
        <div>
          <label htmlFor="login-password" className="sr-only">Password</label>
          <Input id="login-password" data-testid="login-password-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="h-12 rounded-sm border-black/15" />
        </div>
        {error && <p data-testid="login-error" className="font-body text-sm text-ember">{error}</p>}
        <button type="submit" data-testid="login-submit-button" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 font-display text-sm font-medium bg-ink text-paper h-12 rounded-sm hover:bg-electric transition-colors disabled:opacity-60">
          {loading ? "Logging in…" : "Log in"}
          {!loading && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
        </button>
      </form>
    </AuthShell>
  );
}
