from datetime import datetime

from flask import Blueprint, current_app, jsonify, request

from app.extensions import db
from app.models.order import Order, OrderStatus, PaymentMethod
from app.models.product import Product
from app.services.logistics import planifier_collecte_nuit
from app.services.escrow import liberer_fonds, EscrowError

orders_bp = Blueprint("orders", __name__, url_prefix="/api/orders")

# Coût de livraison forfaitaire (peut être remplacé par un calcul dynamique
# selon la distance / le poids dans une prochaine itération)
COUT_LIVRAISON_FORFAITAIRE = 1500.0

# Transitions de statut autorisées (machine à états simple)
TRANSITIONS_AUTORISEES = {
    OrderStatus.EN_ATTENTE: {OrderStatus.PAYE_SEQUESTRE, OrderStatus.ANNULEE},
    OrderStatus.PAYE_SEQUESTRE: {OrderStatus.COLLECTE_PROGRAMMEE, OrderStatus.ANNULEE},
    OrderStatus.COLLECTE_PROGRAMMEE: {OrderStatus.EN_TRANSIT_NUIT},
    OrderStatus.EN_TRANSIT_NUIT: {OrderStatus.ARRIVEE_ENTREPOT},
    OrderStatus.ARRIVEE_ENTREPOT: {OrderStatus.LIVRE_FONDS_LIBERES},
    OrderStatus.LIVRE_FONDS_LIBERES: set(),
    OrderStatus.ANNULEE: set(),
}


@orders_bp.route("", methods=["GET"])
def list_orders():
    """
    GET /api/orders — Liste des commandes, filtrable par acheteur.

    Filtres optionnels via query params :
    - id_acheteur : commandes d'un acheteur donné (historique / suivi)
    - statut : filtre par statut
    """
    query = Order.query

    id_acheteur = request.args.get("id_acheteur")
    if id_acheteur:
        query = query.filter_by(id_acheteur=id_acheteur)

    statut = request.args.get("statut")
    if statut:
        try:
            query = query.filter_by(statut=OrderStatus(statut))
        except ValueError:
            return jsonify({"erreur": f"Statut invalide : {statut}"}), 400

    commandes = query.order_by(Order.created_at.desc()).all()
    return jsonify([c.to_dict() for c in commandes]), 200


@orders_bp.route("", methods=["POST"])
def create_order():
    """
    POST /api/orders — Crée une commande et programme automatiquement
    la collecte de nuit selon l'heure de la commande.

    Body JSON attendu :
    {
        "id_acheteur": "<uuid>",
        "id_produit": "<uuid>",
        "quantite_commandee": 20
    }
    """
    data = request.get_json(silent=True) or {}

    for champ in ("id_acheteur", "id_produit", "quantite_commandee"):
        if champ not in data:
            return jsonify({"erreur": f"Champ manquant : {champ}"}), 400

    produit = Product.query.get(data["id_produit"])
    if produit is None:
        return jsonify({"erreur": "Produit introuvable"}), 404

    quantite = float(data["quantite_commandee"])
    if quantite <= 0:
        return jsonify({"erreur": "La quantité commandée doit être positive"}), 400
    if quantite > produit.quantite_disponible:
        return jsonify({"erreur": "Quantité demandée supérieure au stock disponible"}), 400

    maintenant = datetime.utcnow()
    cutoff = current_app.config.get("NIGHT_COLLECTION_CUTOFF_HOUR", 20)
    warehouse_hour = current_app.config.get("WAREHOUSE_ARRIVAL_HOUR", 13)
    planning = planifier_collecte_nuit(maintenant, cutoff, warehouse_hour)

    cout_total = produit.prix_omnia * quantite

    order = Order(
        id_acheteur=data["id_acheteur"],
        id_produit=produit.id,
        quantite_commandee=quantite,
        prix_unitaire_omnia=produit.prix_omnia,
        prix_unitaire_marche=produit.prix_marche,
        cout_total=cout_total,
        cout_livraison=COUT_LIVRAISON_FORFAITAIRE,
        statut=OrderStatus.EN_ATTENTE,
        date_collecte_prevue=planning["date_collecte_prevue"],
        date_livraison_prevue=planning["date_livraison_prevue"],
    )

    # On réserve le stock immédiatement pour éviter la survente
    produit.quantite_disponible -= quantite

    db.session.add(order)
    db.session.commit()

    reponse = order.to_dict()
    reponse["collecte_dans_les_delais"] = planning["dans_les_delais"]
    return jsonify(reponse), 201


@orders_bp.route("/<order_id>", methods=["GET"])
def get_order(order_id):
    """GET /api/orders/<id> — Détail d'une commande, avec timeline."""
    order = Order.query.get(order_id)
    if order is None:
        return jsonify({"erreur": "Commande introuvable"}), 404
    return jsonify(order.to_dict()), 200


@orders_bp.route("/<order_id>/status", methods=["PATCH"])
def update_order_status(order_id):
    """
    PATCH /api/orders/<id>/status — Fait avancer une commande dans la
    timeline logistique.

    Body JSON attendu : { "statut": "en_transit_nuit" }

    Statuts valides : collecte_programmee, en_transit_nuit,
    arrivee_entrepot, livre_fonds_liberes, annulee.

    Le passage à `livre_fonds_liberes` déclenche automatiquement la
    libération des fonds vers le producteur (voir services/escrow.py).
    """
    order = Order.query.get(order_id)
    if order is None:
        return jsonify({"erreur": "Commande introuvable"}), 404

    data = request.get_json(silent=True) or {}
    nouveau_statut_str = data.get("statut")
    if not nouveau_statut_str:
        return jsonify({"erreur": "Champ 'statut' manquant"}), 400

    try:
        nouveau_statut = OrderStatus(nouveau_statut_str)
    except ValueError:
        return jsonify({"erreur": f"Statut invalide : {nouveau_statut_str}"}), 400

    if nouveau_statut not in TRANSITIONS_AUTORISEES.get(order.statut, set()):
        return (
            jsonify(
                {
                    "erreur": f"Transition invalide : {order.statut.value} → "
                    f"{nouveau_statut.value}"
                }
            ),
            409,
        )

    # Cas particulier : la libération des fonds passe par le service dédié
    if nouveau_statut == OrderStatus.LIVRE_FONDS_LIBERES:
        try:
            order = liberer_fonds(order.id)
        except EscrowError as exc:
            return jsonify({"erreur": str(exc)}), 409
        return jsonify(order.to_dict()), 200

    # Horodatage automatique selon l'étape franchie
    maintenant = datetime.utcnow()
    if nouveau_statut == OrderStatus.COLLECTE_PROGRAMMEE:
        pass  # date_collecte_prevue déjà fixée à la création
    elif nouveau_statut == OrderStatus.EN_TRANSIT_NUIT:
        order.date_collecte_reelle = maintenant
        order.date_depart_transit = maintenant
    elif nouveau_statut == OrderStatus.ARRIVEE_ENTREPOT:
        order.date_arrivee_entrepot = maintenant

    order.statut = nouveau_statut
    order.updated_at = maintenant
    db.session.commit()

    return jsonify(order.to_dict()), 200
