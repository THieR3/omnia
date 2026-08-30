from datetime import datetime

from app.extensions import db
from app.models.order import Order, OrderStatus


class EscrowError(Exception):
    """Erreur levée lorsqu'une opération de séquestre est invalide."""


def marquer_paye_sequestre(order: Order, methode_paiement) -> Order:
    """
    Appelée après confirmation du paiement (Wave / Orange Money).
    L'argent est considéré comme bloqué sur la plateforme : le statut de
    la commande passe à `paye_sequestre`, mais AUCUN transfert vers le
    producteur n'a lieu à ce stade.
    """
    if order.statut != OrderStatus.EN_ATTENTE:
        raise EscrowError(
            f"Impossible de marquer la commande {order.id} comme payée : "
            f"statut actuel = {order.statut}"
        )

    order.methode_paiement = methode_paiement
    order.statut = OrderStatus.PAYE_SEQUESTRE
    order.updated_at = datetime.utcnow()

    db.session.commit()
    return order


def liberer_fonds(order_id: str) -> Order:
    """
    Libère les fonds séquestrés vers le solde du producteur.

    Ne doit être appelée QUE lorsque l'acheteur clique sur
    "Confirmer la réception". Transfère `cout_total` (hors frais de
    livraison, qui restent acquis à la plateforme/au transporteur) vers
    le solde du producteur, et fait passer la commande au statut final
    `livre_fonds_liberes`.
    """
    order = Order.query.get(order_id)
    if order is None:
        raise EscrowError(f"Commande introuvable : {order_id}")

    if order.statut != OrderStatus.ARRIVEE_ENTREPOT:
        raise EscrowError(
            "Les fonds ne peuvent être libérés que pour une commande arrivée "
            f"à l'entrepôt. Statut actuel de la commande {order.id} : {order.statut}"
        )

    producteur = order.produit.producteur
    montant_producteur = order.prix_unitaire_omnia * order.quantite_commandee

    producteur.solde += montant_producteur

    order.statut = OrderStatus.LIVRE_FONDS_LIBERES
    order.date_reception_confirmee = datetime.utcnow()
    order.updated_at = datetime.utcnow()

    db.session.commit()
    return order
