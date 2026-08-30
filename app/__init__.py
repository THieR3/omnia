import os

from flask import Flask, jsonify

from app.config import config_by_name
from app.extensions import db, migrate, cors
from app.routes import register_routes


def create_app(env=None):
    env = env or os.environ.get("FLASK_ENV", "development")

    app = Flask(__name__)
    app.config.from_object(config_by_name[env])

    # Extensions
    db.init_app(app)
    migrate.init_app(app, db)
    cors.init_app(app)

    # Modèles importés ici pour que Flask-Migrate les détecte
    from app import models  # noqa: F401

    # Routes
    register_routes(app)

    @app.route("/", methods=["GET"])
    def index():
        return jsonify({"status": "ok", "service": "omnia-api"}), 200

    @app.route("/api/health", methods=["GET"])
    def health():
        return jsonify({"status": "ok", "service": "omnia-api"}), 200

    return app
