from flask import Blueprint, jsonify, request

from app.extensions import db
from app.models.user import User, UserRole
from app.utils.validators import (
    MOT_DE_PASSE_LONGUEUR_MIN,
    est_mot_de_passe_valide,
    est_telephone_senegal_valide,
)

users_bp = Blueprint("users", __name__, url_prefix="/api/users")

# Rôles ouverts à l'auto-inscription (l'admin est créé hors application,
# ex: via seed.py, pas via ce formulaire public)
ROLES_INSCRIPTION_AUTORISES = {UserRole.PRODUCTEUR.value, UserRole.ACHETEUR_PRO.value}


@users_bp.route("", methods=["GET"])
def get_users():
    """
    GET /api/users — Recherche/liste d'utilisateurs (utilisé par le
    tableau de bord opérateur). Ne sert plus à l'authentification :
    voir POST /api/auth/login pour la connexion par mot de passe.

    Filtres optionnels via query params :
    - telephone : recherche exacte (ex: +221774445566)
    - role : producteur, acheteur_pro, admin
    """
    query = User.query

    telephone = request.args.get("telephone")
    if telephone:
        query = query.filter_by(telephone=telephone)

    role = request.args.get("role")
    if role:
        query = query.filter_by(role=role)

    utilisateurs = query.order_by(User.created_at.desc()).all()
    return jsonify([u.to_dict() for u in utilisateurs]), 200


@users_bp.route("", methods=["POST"])
def create_user():
    """
    POST /api/users — Inscription d'un compte acheteur professionnel ou
    producteur.

    Body JSON attendu :
    {
        "nom": "Aïda Ndiaye",
        "role": "acheteur_pro",   // ou "producteur"
        "telephone": "+221771234567",
        "password": "********",
        "email": "aida@example.com",   // optionnel
        "region": "Dakar"
    }
    """
    data = request.get_json(silent=True) or {}

    champs_requis = ["nom", "role", "telephone", "password", "region"]
    manquants = [c for c in champs_requis if not data.get(c)]
    if manquants:
        return jsonify({"erreur": f"Champs manquants : {', '.join(manquants)}"}), 400

    if not est_mot_de_passe_valide(data["password"]):
        return (
            jsonify(
                {
                    "erreur": "Mot de passe trop court "
                    f"(minimum {MOT_DE_PASSE_LONGUEUR_MIN} caractères)"
                }
            ),
            400,
        )

    if data["role"] not in ROLES_INSCRIPTION_AUTORISES:
        return (
            jsonify(
                {
                    "erreur": "Rôle invalide pour une inscription. Attendu : "
                    f"{', '.join(sorted(ROLES_INSCRIPTION_AUTORISES))}"
                }
            ),
            400,
        )

    if not est_telephone_senegal_valide(data["telephone"]):
        return (
            jsonify({"erreur": "Numéro de téléphone invalide (format attendu : +221XXXXXXXXX)"}),
            400,
        )

    if User.query.filter_by(telephone=data["telephone"]).first():
        return jsonify({"erreur": "Ce numéro de téléphone est déjà utilisé"}), 409

    email = data.get("email") or None
    if email and User.query.filter_by(email=email).first():
        return jsonify({"erreur": "Cet email est déjà utilisé"}), 409

    utilisateur = User(
        nom=data["nom"],
        role=UserRole(data["role"]),
        telephone=data["telephone"],
        email=email,
        region=data["region"],
        est_verifie=False,
        photo_url=data.get("photo_url"),
    )
    utilisateur.set_password(data["password"])
    db.session.add(utilisateur)
    db.session.commit()

    return jsonify(utilisateur.to_dict()), 201


@users_bp.route("/<user_id>", methods=["GET"])
def get_user(user_id):
    """GET /api/users/<id> — Profil d'un utilisateur."""
    utilisateur = User.query.get(user_id)
    if utilisateur is None:
        return jsonify({"erreur": "Utilisateur introuvable"}), 404
    return jsonify(utilisateur.to_dict()), 200
