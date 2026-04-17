"""
ChurnSight — Prediction & SHAP Explainability Utilities
"""

import pickle
import os
import numpy as np
import pandas as pd
import shap

BASE = os.path.dirname(__file__)

def _load():
    with open(os.path.join(BASE, "model.pkl"),         "rb") as f: model         = pickle.load(f)
    with open(os.path.join(BASE, "scaler.pkl"),        "rb") as f: scaler        = pickle.load(f)
    with open(os.path.join(BASE, "feature_names.pkl"), "rb") as f: feature_names = pickle.load(f)
    return model, scaler, feature_names

_model, _scaler, _feature_names = _load()
_explainer = shap.TreeExplainer(_model)

NUM_COLS = ["tenure", "monthly_charges", "total_charges", "num_products", "support_calls"]

def _build_row(data: dict) -> pd.DataFrame:
    """Convert raw API payload to a model-ready DataFrame row."""
    CONTRACT_OPTS  = ["Month-to-month", "One year", "Two year"]
    INTERNET_OPTS  = ["DSL", "Fiber optic", "No"]
    PAYMENT_OPTS   = ["Electronic check", "Mailed check", "Bank transfer", "Credit card"]

    row = {f: 0 for f in _feature_names}

    # numeric
    for col in NUM_COLS:
        row[col] = float(data.get(col, 0))

    # binary
    for col in ["senior_citizen", "partner", "dependents", "paperless_billing"]:
        row[col] = int(data.get(col, 0))

    # one-hot contract
    for opt in CONTRACT_OPTS:
        key = f"contract_type_{opt}"
        if key in row:
            row[key] = 1 if data.get("contract_type") == opt else 0

    # one-hot internet
    for opt in INTERNET_OPTS:
        key = f"internet_service_{opt}"
        if key in row:
            row[key] = 1 if data.get("internet_service") == opt else 0

    # one-hot payment
    for opt in PAYMENT_OPTS:
        key = f"payment_method_{opt}"
        if key in row:
            row[key] = 1 if data.get("payment_method") == opt else 0

    df = pd.DataFrame([row])[_feature_names]
    df[NUM_COLS] = _scaler.transform(df[NUM_COLS])
    return df

def predict(data: dict) -> dict:
    df   = _build_row(data)
    prob = float(_model.predict_proba(df)[0][1])
    risk = "High" if prob >= 0.6 else "Medium" if prob >= 0.35 else "Low"

    # SHAP top drivers
    shap_vals = _explainer.shap_values(df)[0]
    pairs     = sorted(zip(_feature_names, shap_vals), key=lambda x: abs(x[1]), reverse=True)
    drivers   = [
        {"feature": f.replace("_", " ").title(), "impact": round(float(v), 4)}
        for f, v in pairs[:5]
    ]

    return {"churn_probability": round(prob, 4), "risk_level": risk, "top_drivers": drivers}
