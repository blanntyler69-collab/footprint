import { motion } from "framer-motion";
import {
  ShieldAlert,
  Link2,
  KeyRound,
  Database,
  MapPin,
  Smartphone,
  Clock,
  CheckCircle2,
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.05 } }),
};

function scoreColor(score) {
  if (score >= 70) return "#E05D3A";
  if (score >= 45) return "#C28B2B";
  return "#1A44FF";
}

const IMPACT_STYLE = {
  high: "bg-ember/10 text-ember border-ember/30",
  medium: "bg-[#C28B2B]/10 text-[#9a6c1f] border-[#C28B2B]/30",
  low: "bg-electric/10 text-electric border-electric/30",
};

export default function FootprintReport({ data }) {
  if (!data) return null;
  const color = scoreColor(data.score);

  return (
    <div className="space-y-6" data-testid="footprint-report">
      {/* Score + summary */}
      <div className="grid lg:grid-cols-12 gap-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          data-testid="exposure-score"
          className="lg:col-span-4 bg-ink text-paper border border-black/10 rounded-sm p-8 flex flex-col justify-between"
        >
          <div className="flex items-center gap-2 mb-6">
            <ShieldAlert className="h-5 w-5" strokeWidth={1.5} style={{ color }} />
            <span className="font-display text-xs uppercase tracking-[0.2em] font-bold">
              Exposure score
            </span>
          </div>
          <div>
            <div className="font-serif font-light leading-none" style={{ fontSize: "5rem", color }}>
              {data.score}
            </div>
            <p className="font-display text-lg mt-2">{data.level}</p>
          </div>
          <div className="mt-6 h-2 w-full bg-paper/15 rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${data.score}%`, background: color }} />
          </div>
          <p className="font-body text-sm text-paper/60 mt-3">
            Lower is calmer. Work the list below to bring it down.
          </p>
        </motion.div>

        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-px bg-black/10 border border-black/10 rounded-sm overflow-hidden">
          {[
            { icon: ShieldAlert, label: "Breaches", value: data.stats.breaches },
            { icon: Link2, label: "Linked accounts", value: data.stats.linked_accounts },
            { icon: Database, label: "Data brokers", value: data.stats.data_brokers },
            { icon: KeyRound, label: "Reused passwords", value: data.stats.password_reuse },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              variants={fadeUp}
              custom={i + 1}
              initial="hidden"
              animate="show"
              className="bg-surface p-6 flex flex-col gap-3"
            >
              <s.icon className="h-5 w-5 text-electric" strokeWidth={1.5} />
              <div className="font-serif text-4xl font-light">{s.value}</div>
              <div className="font-display text-xs uppercase tracking-[0.15em] text-slate2">
                {s.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Breaches + Recommendations */}
      <div className="grid lg:grid-cols-12 gap-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          data-testid="breaches-list"
          className="lg:col-span-7 bg-surface border border-black/10 rounded-sm p-8"
        >
          <h3 className="font-display text-xl font-medium mb-6">Where you've appeared in breaches</h3>
          <div className="space-y-4">
            {data.breaches.map((b) => (
              <div key={b.name} className="flex items-start justify-between border-b border-black/10 pb-4 last:border-0 last:pb-0">
                <div>
                  <div className="font-display font-medium">{b.name}</div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {b.types.map((t) => (
                      <span key={t} className="font-body text-xs bg-surface-muted px-2 py-0.5 rounded-sm text-slate2">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="font-serif text-2xl font-light text-black/30">{b.year}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          custom={1}
          initial="hidden"
          animate="show"
          data-testid="recommendations"
          className="lg:col-span-5 bg-surface border border-black/10 rounded-sm p-8"
        >
          <h3 className="font-display text-xl font-medium mb-6">Your calm clean-up list</h3>
          <ul className="space-y-4">
            {data.recommendations.map((r, i) => (
              <li key={i} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-electric flex-shrink-0 mt-0.5" strokeWidth={1.5} />
                <div className="flex-1">
                  <p className="font-body text-sm text-ink leading-snug">{r.label}</p>
                  <span className={`inline-block mt-1 font-display text-[10px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-sm border ${IMPACT_STYLE[r.impact] || IMPACT_STYLE.low}`}>
                    {r.impact} impact
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </motion.div>
      </div>

      {/* Linked + Metadata */}
      <div className="grid lg:grid-cols-12 gap-6">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="lg:col-span-7 bg-surface border border-black/10 rounded-sm p-8"
        >
          <h3 className="font-display text-xl font-medium mb-6">Accounts linked to this address</h3>
          <div className="flex flex-wrap gap-2">
            {data.linked_accounts.map((a) => (
              <span key={a} className="font-display text-sm border border-black/15 px-3 py-1.5 rounded-full">
                {a}
              </span>
            ))}
          </div>
          <h4 className="font-display text-sm uppercase tracking-[0.15em] text-slate2 mt-8 mb-3">
            Data-broker listings
          </h4>
          <div className="flex flex-wrap gap-2">
            {data.data_broker_listings.map((a) => (
              <span key={a} className="font-body text-sm bg-surface-muted px-3 py-1.5 rounded-sm text-slate2">
                {a}
              </span>
            ))}
          </div>
        </motion.div>

        <motion.div
          variants={fadeUp}
          custom={1}
          initial="hidden"
          animate="show"
          className="lg:col-span-5 bg-surface border border-black/10 rounded-sm p-8"
        >
          <h3 className="font-display text-xl font-medium mb-6">Metadata trail</h3>
          <div className="space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-2 text-slate2">
                <MapPin className="h-4 w-4" strokeWidth={1.5} />
                <span className="font-display text-xs uppercase tracking-[0.15em]">Locations</span>
              </div>
              <p className="font-body text-sm">{data.metadata.locations.join(" · ")}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2 text-slate2">
                <Smartphone className="h-4 w-4" strokeWidth={1.5} />
                <span className="font-display text-xs uppercase tracking-[0.15em]">Devices</span>
              </div>
              <p className="font-body text-sm">{data.metadata.devices.join(" · ")}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2 text-slate2">
                <Clock className="h-4 w-4" strokeWidth={1.5} />
                <span className="font-display text-xs uppercase tracking-[0.15em]">Last seen</span>
              </div>
              <p className="font-body text-sm">{data.metadata.last_seen}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
