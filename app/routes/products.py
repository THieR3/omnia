from flask import Blueprint, jsonify, request

from app.extensions import db
from app.models.product import Product

products_bp = Blueprint("products", __name__, url_prefix="/api/products")


@products_bp.route("", methods=["GET"])
def get_products():
    """
    GET /api/products

    Liste le catalogue produits (mobile-first : origine + % d'économie
    inclus dans chaque item). Filtres optionnels via query params :
    - region : filtre par région d'origine
    - producteur_id : filtre par producteur
    - tous : si "true", inclut aussi les produits inactifs (utilisé par
      l'espace producteur pour voir ses propres produits, et par le
      tableau de bord opérateur)
    """
    query = Product.query
    if request.args.get("tous") != "true":
        query = query.filter_by(est_actif=True)

    region = request.args.get("region")
    if region:
        query = query.filter(Product.region_origine.ilike(f"%{region}%"))

    producteur_id = request.args.get("producteur_id")
    if producteur_id:
        query = query.filter_by(id_producteur=producteur_id)

    produits = query.order_by(Product.created_at.desc()).all()
    return jsonify([p.to_dict() for p in produits]), 200


@products_bp.route("/<product_id>", methods=["GET"])
def get_product(product_id):
    """GET /api/products/<id> — Fiche produit détaillée."""
    produit = Product.query.get(product_id)
    if produit is None:
        return jsonify({"erreur": "Produit introuvable"}), 404
    return jsonify(produit.to_dict()), 200


@products_bp.route("", methods=["POST"])
def create_product():
    """
    POST /api/products — Création d'un produit par un producteur.

    Body JSON attendu :
    {
        "nom": "Riz local premium",
        "description": "...",
        "prix_omnia": 450,
        "prix_marche": 600,
        "unite": "kg",
        "region_origine": "Saint-Louis",
        "quantite_disponible": 500,
        "id_producteur": "<uuid>"
    }
    """
    data = request.get_json(silent=True) or {}

    champs_requis = [
        "nom",
        "prix_omnia",
        "prix_marche",
        "region_origine",
        "quantite_disponible",
        "id_producteur",
    ]
    manquants = [c for c in champs_requis if c not in data]
    if manquants:
        return jsonify({"erreur": f"Champs manquants : {', '.join(manquants)}"}), 400

    produit = Product(
        nom=data["nom"],
        description=data.get("description"),
        prix_omnia=data["prix_omnia"],
        prix_marche=data["prix_marche"],
        unite=data.get("unite", "kg"),
        region_origine=data["region_origine"],
        quantite_disponible=data["quantite_disponible"],
        id_producteur=data["id_producteur"],
        photo_url=data.get("photo_url"),
    )
    db.session.add(produit)
    db.session.commit()

    return jsonify(produit.to_dict()), 201
