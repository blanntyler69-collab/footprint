import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api, formatApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import AppHeader from "@/components/AppHeader";
import FootprintReport from "@/components/FootprintReport";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function Results() {
  const { scanId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api
      .get(`/scan/${scanId}`)
      .then(({ data }) => active && setData(data))
      .catch((e) => active && setError(formatApiError(e.response?.data?.detail)));
    return () => {
      active = false;
    };
  }, [scanId]);

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader />
      <main className="mx-auto max-w-7xl px-6 lg:px-10 py-12">
        <button
          onClick={() => navigate(-1)}
          data-testid="results-back-button"
          className="inline-flex items-center gap-2 font-display text-sm text-slate2 hover:text-ink mb-8"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} /> Back
        </button>

        {error && (
          <div data-testid="results-error" className="font-body text-ember">{error}</div>
        )}

        {!error && !data && (
          <div className="font-display text-sm uppercase tracking-[0.2em] text-slate2 animate-pulse">
            Reading your footprint…
          </div>
        )}

        {data && (
          <>
            <div className="mb-10">
              <span className="font-display text-xs uppercase tracking-[0.2em] font-bold text-electric">
                Footprint report
              </span>
              <h1 className="mt-3 font-serif font-light text-4xl md:text-5xl tracking-tight">
                {data.email}
              </h1>
            </div>

            {!user && (
              <div
                data-testid="results-save-cta"
                className="mb-8 bg-ink text-paper rounded-sm p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <ShieldCheck className="h-6 w-6 text-electric" strokeWidth={1.5} />
                  <p className="font-body text-sm text-paper/80">
                    Create a free account to save this scan and turn on monitoring.
                  </p>
                </div>
                <Link
                  to="/signup"
                  data-testid="results-signup-link"
                  className="font-display text-sm font-medium bg-paper text-ink px-5 py-2.5 rounded-sm hover:bg-electric hover:text-paper transition-colors whitespace-nowrap"
                >
                  Save my footprint
                </Link>
              </div>
            )}

            <FootprintReport data={data} />
          </>
        )}
      </main>
    </div>
  );
}
