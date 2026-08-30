import enum
import uuid
from datetime import datetime

from app.extensions import db


class OrderStatus(str, enum.Enum):
    EN_ATTENTE = "en_attente"
    PAYE_SEQUESTRE = "paye_sequestre"
    COLLECTE_PROGRAMMEE = "collecte_programmee"
    EN_TRANSIT_NUIT = "en_transit_nuit"
    ARRIVEE_ENTREPOT = "arrivee_entrepot"
    LIVRE_FONDS_LIBERES = "livre_fonds_liberes"
    ANNULEE = "annulee"


class PaymentMethod(str, enum.Enum):
    WAVE = "Wave"
    ORANGE_MONEY = "Orange Money"


class Order(db.Model):
    __tablename__ = "orders"

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))

    id_acheteur = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)
    id_produit = db.Column(db.String(36), db.ForeignKey("products.id"), nullable=False)

    quantite_commandee = db.Column(db.Float, nullable=False)

    # Prix figés au moment de la commande (le prix du produit peut changer plus tard)
    prix_unitaire_omnia = db.Column(db.Float, nullable=False)
    prix_unitaire_marche = db.Column(db.Float, nullable=False)

    cout_total = db.Column(db.Float, nullable=False)
    cout_livraison = db.Column(db.Float, nullable=False, default=0.0)

    statut = db.Column(
        db.Enum(OrderStatus), nullable=False, default=OrderStatus.EN_ATTENTE, index=True
    )
    methode_paiement = db.Column(db.Enum(PaymentMethod), nullable=True)

    # Timeline logistique
    date_collecte_prevue = db.Column(db.DateTime, nullable=True)
    date_livraison_prevue = db.Column(db.DateTime, nullable=True)

    date_collecte_reelle = db.Column(db.DateTime, nullable=True)
    date_depart_transit = db.Column(db.DateTime, nullable=True)
    date_arrivee_entrepot = db.Column(db.DateTime, nullable=True)
    date_reception_confirmee = db.Column(db.DateTime, nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    produit = db.relationship("Product", backref="commandes")

    @property
    def economie_realisee(self) -> float:
        """Montant total économisé sur cette commande (en FCFA)."""
        return round(
            (self.prix_unitaire_marche - self.prix_unitaire_omnia) * self.quantite_commandee, 2
        )

    def to_dict(self):
        return {
            "id": self.id,
            "id_acheteur": self.id_acheteur,
            "acheteur_nom": self.acheteur.nom if self.acheteur else None,
            "id_produit": self.id_produit,
            "produit_nom": self.produit.nom if self.produit else None,
            "quantite_commandee": self.quantite_commandee,
            "prix_unitaire_omnia": self.prix_unitaire_omnia,
            "prix_unitaire_marche": self.prix_unitaire_marche,
            "cout_total": self.cout_total,
            "cout_livraison": self.cout_livraison,
            "statut": self.statut.value if self.statut else None,
            "methode_paiement": self.methode_paiement.value if self.methode_paiement else None,
            "economie_realisee": self.economie_realisee,
            "timeline": {
                "commande_creee": self.created_at.isoformat() if self.created_at else None,
                "collecte_prevue": self.date_collecte_prevue.isoformat()
                if self.date_collecte_prevue
                else None,
                "collecte_reelle": self.date_collecte_reelle.isoformat()
                if self.date_collecte_reelle
                else None,
                "depart_transit": self.date_depart_transit.isoformat()
                if self.date_depart_transit
                else None,
                "arrivee_entrepot": self.date_arrivee_entrepot.isoformat()
                if self.date_arrivee_entrepot
                else None,
                "livraison_prevue": self.date_livraison_prevue.isoformat()
                if self.date_livraison_prevue
                else None,
                "reception_confirmee": self.date_reception_confirmee.isoformat()
                if self.date_reception_confirmee
                else None,
            },
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<Order {self.id} - {self.statut}>"
