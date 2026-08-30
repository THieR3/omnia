import uuid

from flask import Blueprint, jsonify, request

from app.models.order import Order, PaymentMethod
from app.services.escrow import marquer_paye_sequestre, EscrowError

payments_bp = Blueprint("payments", __name__, url_prefix="/api/payments")


@payments_bp.route("/initiate", methods=["POST"])
def initiate_payment():
    """
    POST /api/payments/initiate — Simule l'initiation d'un paiement via
    Wave ou Orange Money.

    Body JSON attendu :
    {
        "order_id": "<uuid>",
        "methode": "Wave"   // ou "Orange Money"
    }

    Dans une intégration réelle, cet endpoint appellerait l'API du
    provider (Wave Checkout API / Orange Money Web Payment) et
    redirigerait l'acheteur vers la page de paiement. Ici on simule un
    paiement immédiatement réussi et on fait passer la commande en
    statut `paye_sequestre` : les fonds sont bloqués sur la plateforme.
    """
    data = request.get_json(silent=True) or {}
    order_id = data.get("order_id")
    methode_str = data.get("methode")

    if not order_id or not methode_str:
        return jsonify({"erreur": "Champs 'order_id' et 'methode' requis"}), 400

    try:
        methode = PaymentMethod(methode_str)
    except ValueError:
        return jsonify({"erreur": f"Méthode de paiement invalide : {methode_str}"}), 400

    order = Order.query.get(order_id)
    if order is None:
        return jsonify({"erreur": "Commande introuvable"}), 404

    # --- Simulation de l'appel au provider (Wave / Orange Money) ---
    transaction_simulee = {
        "transaction_id": str(uuid.uuid4()),
        "provider": methode.value,
        "montant": order.cout_total + order.cout_livraison,
        "statut_provider": "reussi",
    }
    # ------------------------------------------------------------------

    try:
        order = marquer_paye_sequestre(order, methode)
    except EscrowError as exc:
        return jsonify({"erreur": str(exc)}), 409

    return (
        jsonify(
            {
                "message": "Paiement reçu, fonds bloqués en séquestre",
                "transaction": transaction_simulee,
                "order": order.to_dict(),
            }
        ),
        200,
    )


@payments_bp.route("/confirm-reception/<order_id>", methods=["POST"])
def confirm_reception(order_id):
    """
    POST /api/payments/confirm-reception/<order_id>

    Raccourci appelé quand l'acheteur clique sur "Confirmer la
    réception" : délègue à update_order_status(livre_fonds_liberes),
    qui appelle en interne liberer_fonds(order_id).
    """
    from app.services.escrow import liberer_fonds

    try:
        order = liberer_fonds(order_id)
    except EscrowError as exc:
        return jsonify({"erreur": str(exc)}), 409

    return jsonify({"message": "Réception confirmée, fonds libérés au producteur",
                     "order": order.to_dict()}), 200
