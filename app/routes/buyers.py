from flask import Blueprint, jsonify

from app.models.order import Order, OrderStatus
from app.models.user import User

buyers_bp = Blueprint("buyers", __name__, url_prefix="/api/buyers")


@buyers_bp.route("/<buyer_id>/stats", methods=["GET"])
def get_buyer_stats(buyer_id):
    """
    GET /api/buyers/<id>/stats — Statistiques du dashboard acheteur :
    - nombre total de commandes livrées
    - montant total économisé (somme des économies par commande livrée)
    - liste des producteurs suivis (déduits des commandes livrées)

    Exemple : dashboard d'Aïda Ndiaye.
    """
    acheteur = User.query.get(buyer_id)
    if acheteur is None:
        return jsonify({"erreur": "Acheteur introuvable"}), 404

    commandes_livrees = Order.query.filter_by(
        id_acheteur=buyer_id, statut=OrderStatus.LIVRE_FONDS_LIBERES
    ).all()

    nombre_commandes_livrees = len(commandes_livrees)
    total_economise = round(sum(c.economie_realisee for c in commandes_livrees), 2)

    producteurs_suivis = {}
    for commande in commandes_livrees:
        producteur = commande.produit.producteur if commande.produit else None
        if producteur and producteur.id not in producteurs_suivis:
            producteurs_suivis[producteur.id] = {
                "id": producteur.id,
                "nom": producteur.nom,
                "region": producteur.region,
                "photo_url": producteur.photo_url,
            }

    return (
        jsonify(
            {
                "acheteur": acheteur.nom,
                "nombre_commandes_livrees": nombre_commandes_livrees,
                "total_economise": total_economise,
                "producteurs_suivis": list(producteurs_suivis.values()),
            }
        ),
        200,
    )
