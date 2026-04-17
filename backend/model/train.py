"""
ChurnSight — Model Training Pipeline
Trains an XGBoost classifier on telecom churn data.
Run: python train.py
Outputs: model.pkl, scaler.pkl, feature_names.pkl
"""

import pandas as pd
import numpy as np
import pickle
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score, classification_report
from xgboost import XGBClassifier

#  reproducibility 
np.random.seed(42)
N = 10_000

#  generate synthetic telecom dataset 
def generate_data(n=N):
    tenure          = np.random.randint(1, 73, n)
    monthly_charges = np.round(np.random.uniform(20, 120, n), 2)
    total_charges   = np.round(monthly_charges * tenure + np.random.normal(0, 50, n), 2)
    num_products    = np.random.randint(1, 6, n)
    support_calls   = np.random.poisson(1.5, n)
    contract_type   = np.random.choice(["Month-to-month", "One year", "Two year"], n, p=[0.55, 0.25, 0.20])
    internet_service= np.random.choice(["DSL", "Fiber optic", "No"], n, p=[0.35, 0.45, 0.20])
    payment_method  = np.random.choice(["Electronic check", "Mailed check", "Bank transfer", "Credit card"], n)
    senior_citizen  = np.random.binomial(1, 0.16, n)
    partner         = np.random.binomial(1, 0.48, n)
    dependents      = np.random.binomial(1, 0.30, n)
    paperless       = np.random.binomial(1, 0.59, n)

    # churn probability influenced by features
    churn_prob = (
        0.35
        - 0.004 * tenure
        + 0.002 * monthly_charges
        + 0.05  * (contract_type == "Month-to-month")
        - 0.08  * (contract_type == "Two year")
        + 0.03  * support_calls
        + 0.04  * senior_citizen
        - 0.02  * num_products
    )
    churn_prob = np.clip(churn_prob, 0.02, 0.95)
    churn      = np.random.binomial(1, churn_prob, n)

    df = pd.DataFrame({
        "tenure": tenure,
        "monthly_charges": monthly_charges,
        "total_charges": total_charges,
        "num_products": num_products,
        "support_calls": support_calls,
        "senior_citizen": senior_citizen,
        "partner": partner,
        "dependents": dependents,
        "paperless_billing": paperless,
        "contract_type": contract_type,
        "internet_service": internet_service,
        "payment_method": payment_method,
        "churn": churn,
    })
    return df

#  preprocess 
def preprocess(df):
    df = pd.get_dummies(df, columns=["contract_type", "internet_service", "payment_method"], drop_first=False)
    return df

#  train 
def train():
    print("Generating dataset...")
    df = generate_data()
    df.to_csv(os.path.join(os.path.dirname(__file__), "../../data/telecom_churn.csv"), index=False)
    print(f"Dataset saved — {len(df):,} rows, churn rate: {df['churn'].mean():.1%}")

    df_processed = preprocess(df)
    X = df_processed.drop("churn", axis=1)
    y = df_processed["churn"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

    scaler = StandardScaler()
    num_cols = ["tenure", "monthly_charges", "total_charges", "num_products", "support_calls"]
    X_train[num_cols] = scaler.fit_transform(X_train[num_cols])
    X_test[num_cols]  = scaler.transform(X_test[num_cols])

    print("Training XGBoost model...")
    model = XGBClassifier(
        n_estimators=300,
        max_depth=5,
        learning_rate=0.05,
        subsample=0.8,
        colsample_bytree=0.8,
        use_label_encoder=False,
        eval_metric="logloss",
        random_state=42,
    )
    model.fit(X_train, y_train, eval_set=[(X_test, y_test)], verbose=False)

    y_prob = model.predict_proba(X_test)[:, 1]
    auc    = roc_auc_score(y_test, y_prob)
    print(f"\nTest AUC-ROC: {auc:.4f}")
    print(classification_report(y_test, model.predict(X_test)))

    # save artefacts
    out = os.path.dirname(__file__)
    with open(os.path.join(out, "model.pkl"),         "wb") as f: pickle.dump(model,              f)
    with open(os.path.join(out, "scaler.pkl"),        "wb") as f: pickle.dump(scaler,             f)
    with open(os.path.join(out, "feature_names.pkl"), "wb") as f: pickle.dump(list(X.columns),   f)
    print("\nArtefacts saved: model.pkl, scaler.pkl, feature_names.pkl")

if __name__ == "__main__":
    train()
