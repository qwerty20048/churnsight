const RISK_COLORS = {
  High:   { ring: "ring-red-500",    badge: "bg-red-500/20 text-red-300",    bar: "bg-red-500" },
  Medium: { ring: "ring-yellow-500", badge: "bg-yellow-500/20 text-yellow-300", bar: "bg-yellow-500" },
  Low:    { ring: "ring-green-500",  badge: "bg-green-500/20 text-green-300",  bar: "bg-green-500" },
};

export default function ResultCard({ result }) {
  const { churn_probability, risk_level, top_drivers } = result;
  const pct   = Math.round(churn_probability * 100);
  const theme = RISK_COLORS[risk_level] || RISK_COLORS.Medium;
  const maxAbs = Math.max(...top_drivers.map(d => Math.abs(d.impact)));

  return (
    <div className={`bg-slate-800 rounded-2xl p-6 border border-slate-700 ring-2 ${theme.ring} space-y-6`}>
      {/* probability meter */}
      <div className="text-center">
        <div className="text-6xl font-black mb-1">{pct}<span className="text-2xl font-normal text-slate-400">%</span></div>
        <div className="text-slate-400 text-sm mb-3">Churn Probability</div>
        <div className="w-full bg-slate-700 rounded-full h-3">
          <div className={`h-3 rounded-full transition-all ${theme.bar}`} style={{ width: `${pct}%` }} />
        </div>
        <span className={`inline-block mt-3 px-3 py-1 rounded-full text-xs font-semibold ${theme.badge}`}>
          {risk_level} Risk
        </span>
      </div>

      {/* SHAP drivers */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Top Churn Drivers (SHAP)</p>
        <div className="space-y-3">
          {top_drivers.map((d, i) => {
            const pctBar = Math.round((Math.abs(d.impact) / maxAbs) * 100);
            const positive = d.impact > 0;
            return (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-300">{d.feature}</span>
                  <span className={positive ? "text-red-400" : "text-green-400"}>
                    {positive ? "" : ""} {Math.abs(d.impact).toFixed(4)}
                  </span>
                </div>
                <div className="w-full bg-slate-700 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${positive ? "bg-red-500" : "bg-green-500"}`}
                    style={{ width: `${pctBar}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 mt-3"> increases churn risk &nbsp;·&nbsp;  decreases churn risk</p>
      </div>
    </div>
  );
}
