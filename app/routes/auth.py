from flask import Blueprint, jsonify, request

from app.models.user import User

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.route("/login", methods=["POST"])
def login():
    """
    POST /api/auth/login — Connexion par téléphone + mot de passe.

    Body JSON attendu : { "telephone": "+221774445566", "password": "..." }

    Message d'erreur volontairement générique (téléphone OU mot de passe
    incorrect) pour ne pas révéler si un numéro est enregistré.
    """
    data = request.get_json(silent=True) or {}
    telephone = data.get("telephone")
    password = data.get("password")

    if not telephone or not password:
        return jsonify({"erreur": "Téléphone et mot de passe requis"}), 400

    utilisateur = User.query.filter_by(telephone=telephone).first()
    if utilisateur is None or not utilisateur.check_password(password):
        return jsonify({"erreur": "Numéro de téléphone ou mot de passe incorrect"}), 401

    return jsonify(utilisateur.to_dict()), 200
