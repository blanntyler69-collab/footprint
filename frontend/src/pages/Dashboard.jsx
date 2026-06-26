import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import AppHeader from "@/components/AppHeader";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Search, ArrowRight, ShieldAlert } from "lucide-react";

function levelColor(score) {
  if (score >= 70) return "#E05D3A";
  if (score >= 45) return "#C28B2B";
  return "#1A44FF";
}

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [scans, setScans] = useState(null);
  const [email, setEmail] = useState("");
  const [scanning, setScanning] = useState(false);

  const load = () => {
    api
      .get("/scans")
      .then(({ data }) => setScans(data))
      .catch(() => setScans([]));
  };

  useEffect(() => {
    load();
  }, []);

  const runScan = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Enter an email to scan.");
      return;
    }
    setScanning(true);
    try {
      const { data } = await api.post("/scan", { email });
      toast.success("Scan complete.");
      navigate(`/results/${data.scan_id}`);
    } catch (err) {
      toast.error(formatApiError(err.response?.data?.detail));
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-6 lg:px-10 py-12">
        <div className="mb-10">
          <span className="font-display text-xs uppercase tracking-[0.2em] font-bold text-electric">
            Your dashboard
          </span>
          <h1 className="mt-3 font-serif font-light text-4xl md:text-5xl tracking-tight">
            Welcome back, <span className="font-serif-italic">{user?.name?.split(" ")[0] || "there"}.</span>
          </h1>
        </div>

        <form
          onSubmit={runScan}
          data-testid="dashboard-scan-form"
          className="bg-surface border border-black/10 rounded-sm p-6 md:p-8 mb-10"
        >
          <label className="font-display text-xs uppercase tracking-[0.2em] font-bold text-slate2">
            Scan a new email
          </label>
          <div className="mt-3 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate2" strokeWidth={1.5} />
              <Input
                data-testid="dashboard-scan-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="pl-11 h-12 rounded-sm border-black/15"
              />
            </div>
            <button
              type="submit"
              data-testid="dashboard-scan-button"
              disabled={scanning}
              className="group inline-flex items-center justify-center gap-2 font-display text-sm font-medium bg-ink text-paper px-7 h-12 rounded-sm hover:bg-electric transition-colors disabled:opacity-60"
            >
              {scanning ? "Scanning…" : "Run scan"}
              {!scanning && <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" strokeWidth={1.5} />}
            </button>
          </div>
        </form>

        <h2 className="font-display text-xl font-medium mb-5">Saved scans</h2>
        {scans === null ? (
          <div className="font-display text-sm uppercase tracking-[0.2em] text-slate2 animate-pulse">Loading…</div>
        ) : scans.length === 0 ? (
          <div data-testid="dashboard-empty" className="border border-dashed border-black/15 rounded-sm p-10 text-center">
            <p className="font-body text-slate2">No saved scans yet. Run your first scan above.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" data-testid="dashboard-scans">
            {scans.map((s) => (
              <Link
                key={s.scan_id}
                to={`/results/${s.scan_id}`}
                data-testid={`scan-card-${s.scan_id}`}
                className="bg-surface border border-black/10 rounded-sm p-6 hover:-translate-y-1 transition-transform"
              >
                <div className="flex items-center justify-between mb-4">
                  <ShieldAlert className="h-5 w-5" strokeWidth={1.5} style={{ color: levelColor(s.score) }} />
                  <span className="font-serif text-3xl font-light" style={{ color: levelColor(s.score) }}>
                    {s.score}
                  </span>
                </div>
                <div className="font-display font-medium truncate">{s.email}</div>
                <div className="font-body text-sm text-slate2 mt-1">{s.level}</div>
                <div className="font-body text-xs text-slate2 mt-4">
                  {s.stats.breaches} breaches · {s.stats.linked_accounts} accounts
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
