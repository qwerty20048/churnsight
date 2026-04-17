"""
ChurnSight — Flask REST API
Run: python app.py
"""

from flask import Flask
from flask_cors import CORS

def create_app():
    app = Flask(__name__)
    CORS(app)

    from routes.predict import predict_bp
    from routes.health  import health_bp

    app.register_blueprint(predict_bp)
    app.register_blueprint(health_bp)

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, host="0.0.0.0", port=5000)
