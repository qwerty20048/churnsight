import { useState } from "react";

const DEFAULTS = {
  tenure: 12,
  monthly_charges: 65,
  total_charges: 780,
  num_products: 2,
  support_calls: 1,
  senior_citizen: 0,
  partner: 0,
  dependents: 0,
  paperless_billing: 1,
  contract_type: "Month-to-month",
  internet_service: "Fiber optic",
  payment_method: "Electronic check",
};

const Field = ({ label, children }) => (
  <div className="flex flex-col gap-1">
    <label className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</label>
    {children}
  </div>
);

const inputCls = "bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500";

export default function CustomerForm({ onSubmit, loading }) {
  const [form, setForm] = useState(DEFAULTS);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      tenure: Number(form.tenure),
      monthly_charges: Number(form.monthly_charges),
      total_charges: Number(form.total_charges),
      num_products: Number(form.num_products),
      support_calls: Number(form.support_calls),
      senior_citizen: Number(form.senior_citizen),
      partner: Number(form.partner),
      dependents: Number(form.dependents),
      paperless_billing: Number(form.paperless_billing),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-slate-800 rounded-2xl p-6 space-y-4 border border-slate-700">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Tenure (months)">
          <input type="number" className={inputCls} value={form.tenure} onChange={e => set("tenure", e.target.value)} min={0} />
        </Field>
        <Field label="Monthly Charges ($)">
          <input type="number" className={inputCls} value={form.monthly_charges} onChange={e => set("monthly_charges", e.target.value)} />
        </Field>
        <Field label="Total Charges ($)">
          <input type="number" className={inputCls} value={form.total_charges} onChange={e => set("total_charges", e.target.value)} />
        </Field>
        <Field label="Num Products">
          <input type="number" className={inputCls} value={form.num_products} onChange={e => set("num_products", e.target.value)} min={1} max={10} />
        </Field>
        <Field label="Support Calls">
          <input type="number" className={inputCls} value={form.support_calls} onChange={e => set("support_calls", e.target.value)} min={0} />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {["senior_citizen", "partner", "dependents", "paperless_billing"].map(k => (
          <Field key={k} label={k.replace(/_/g, " ")}>
            <select className={inputCls} value={form[k]} onChange={e => set(k, e.target.value)}>
              <option value={0}>No</option>
              <option value={1}>Yes</option>
            </select>
          </Field>
        ))}
      </div>

      <Field label="Contract Type">
        <select className={inputCls} value={form.contract_type} onChange={e => set("contract_type", e.target.value)}>
          {["Month-to-month", "One year", "Two year"].map(o => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Internet Service">
        <select className={inputCls} value={form.internet_service} onChange={e => set("internet_service", e.target.value)}>
          {["DSL", "Fiber optic", "No"].map(o => <option key={o}>{o}</option>)}
        </select>
      </Field>
      <Field label="Payment Method">
        <select className={inputCls} value={form.payment_method} onChange={e => set("payment_method", e.target.value)}>
          {["Electronic check", "Mailed check", "Bank transfer", "Credit card"].map(o => <option key={o}>{o}</option>)}
        </select>
      </Field>

      <button
        type="submit"
        disabled={loading}
        className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 transition rounded-xl py-3 font-semibold text-sm"
      >
        {loading ? "Predicting..." : "Predict Churn Risk"}
      </button>
    </form>
  );
}
