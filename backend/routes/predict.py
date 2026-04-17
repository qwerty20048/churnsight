"""
POST /api/predict
Body: JSON with customer fields
Returns: { churn_probability, risk_level, top_drivers }
"""

from flask import Blueprint, request, jsonify
from model.predict import predict

predict_bp = Blueprint("predict", __name__, url_prefix="/api")

REQUIRED = ["tenure", "monthly_charges", "total_charges", "num_products",
            "support_calls", "contract_type", "internet_service", "payment_method"]

@predict_bp.route("/predict", methods=["POST"])
def predict_route():
    data = request.get_json(force=True)
    if not data:
        return jsonify({"error": "No JSON body provided"}), 400

    missing = [f for f in REQUIRED if f not in data]
    if missing:
        return jsonify({"error": f"Missing fields: {missing}"}), 422

    try:
        result = predict(data)
        return jsonify(result), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@predict_bp.route("/batch-predict", methods=["POST"])
def batch_predict():
    data = request.get_json(force=True)
    if not isinstance(data, list):
        return jsonify({"error": "Expected a JSON array of customer objects"}), 400

    results = []
    for i, customer in enumerate(data):
        try:
            results.append({"index": i, **predict(customer)})
        except Exception as e:
            results.append({"index": i, "error": str(e)})

    return jsonify(results), 200
