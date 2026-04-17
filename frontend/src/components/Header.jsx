export default function Header() {
  return (
    <header className="border-b border-slate-700 bg-slate-900/80 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center font-bold text-sm">CS</div>
        <span className="text-lg font-bold tracking-tight">ChurnSight</span>
        <span className="ml-auto text-xs text-slate-400 bg-slate-800 px-3 py-1 rounded-full">
          XGBoost · SHAP Explainability
        </span>
      </div>
    </header>
  );
}
