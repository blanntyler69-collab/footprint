import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { formatApiError } from "@/lib/api";
import AuthShell from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/input";
import { ArrowRight } from "lucide-react";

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
    <AuthShell
      title="Create your account."
      subtitle="Save your scans and turn on monitoring."
      footer={
        <>
          Already have an account?{" "}
          <Link to="/login" data-testid="signup-to-login" className="text-electric underline underline-offset-4">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} data-testid="signup-form" className="space-y-4">
        <div>
          <label htmlFor="signup-name" className="sr-only">Full name</label>
          <Input id="signup-name" data-testid="signup-name-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className="h-12 rounded-sm border-black/15" />
        </div>
        <div>
          <label htmlFor="signup-email" className="sr-only">Email</label>
          <Input id="signup-email" data-testid="signup-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="h-12 rounded-sm border-black/15" />
        </div>
        <div>
          <label htmlFor="signup-password" className="sr-only">Password</label>
          <Input id="signup-password" data-testid="signup-password-input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (min 6 characters)" className="h-12 rounded-sm border-black/15" />
        </div>
        {error && <p data-testid="signup-error" className="font-body text-sm text-ember">{error}</p>}
        <button type="submit" data-testid="signup-submit-button" disabled={loading} className="w-full inline-flex items-center justify-center gap-2 font-display text-sm font-medium bg-ink text-paper h-12 rounded-sm hover:bg-electric transition-colors disabled:opacity-60">
          {loading ? "Creating…" : "Create account"}
          {!loading && <ArrowRight className="h-4 w-4" strokeWidth={1.5} />}
        </button>
      </form>
    </AuthShell>
  );
}
