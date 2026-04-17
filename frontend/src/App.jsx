import { useState } from "react";
import CustomerForm from "./components/CustomerForm";
import ResultCard from "./components/ResultCard";
import Header from "./components/Header";
import "./index.css";

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (formData) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("http://localhost:5000/api/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-white">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-10 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Customer Details</h2>
          <CustomerForm onSubmit={handleSubmit} loading={loading} />
        </div>
        <div>
          <h2 className="text-xl font-semibold mb-4 text-slate-200">Churn Prediction</h2>
          {error && (
            <div className="bg-red-500/20 border border-red-500 rounded-xl p-4 text-red-300">
              {error}
            </div>
          )}
          {result ? (
            <ResultCard result={result} />
          ) : (
            <div className="flex items-center justify-center h-64 rounded-xl border border-slate-700 bg-slate-800/50 text-slate-500">
              {loading ? "Analysing..." : "Submit a customer to see predictions"}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
