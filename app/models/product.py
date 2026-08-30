import uuid
from datetime import datetime

from app.extensions import db


class Product(db.Model):
    __tablename__ = "products"

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))

    nom = db.Column(db.String(150), nullable=False)  # ex: Riz local premium
    description = db.Column(db.Text, nullable=True)

    prix_omnia = db.Column(db.Float, nullable=False)  # prix Omnia au kg/L
    prix_marche = db.Column(db.Float, nullable=False)  # prix du marché de référence

    unite = db.Column(db.String(10), default="kg", nullable=False)  # kg, L, unité...

    region_origine = db.Column(db.String(80), nullable=False)
    quantite_disponible = db.Column(db.Float, nullable=False, default=0.0)

    id_producteur = db.Column(db.String(36), db.ForeignKey("users.id"), nullable=False)

    # Photo du produit (data URI base64 ou URL) — optionnelle
    photo_url = db.Column(db.Text, nullable=True)

    est_actif = db.Column(db.Boolean, default=True, nullable=False)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    @property
    def pourcentage_economie(self) -> float:
        """
        Calcule le pourcentage d'économie réalisé par l'acheteur par rapport
        au prix du marché :

            Economie (%) = ((Prix Marché - Prix Omnia) / Prix Marché) * 100
        """
        if not self.prix_marche or self.prix_marche <= 0:
            return 0.0
        economie = ((self.prix_marche - self.prix_omnia) / self.prix_marche) * 100
        return round(economie, 2)

    def to_dict(self):
        return {
            "id": self.id,
            "nom": self.nom,
            "description": self.description,
            "prix_omnia": self.prix_omnia,
            "prix_marche": self.prix_marche,
            "unite": self.unite,
            "pourcentage_economie": self.pourcentage_economie,
            "region_origine": self.region_origine,
            "quantite_disponible": self.quantite_disponible,
            "photo_url": self.photo_url,
            "id_producteur": self.id_producteur,
            "producteur_nom": self.producteur.nom if self.producteur else None,
            "producteur_photo_url": self.producteur.photo_url if self.producteur else None,
            "producteur_region": self.producteur.region if self.producteur else None,
            "producteur_verifie": self.producteur.est_verifie if self.producteur else None,
            "est_actif": self.est_actif,
        }

    def __repr__(self):
        return f"<Product {self.nom} - {self.prix_omnia}/{self.unite}>"
