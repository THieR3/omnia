import enum
import uuid
from datetime import datetime

from werkzeug.security import check_password_hash, generate_password_hash

from app.extensions import db


class UserRole(str, enum.Enum):
    PRODUCTEUR = "producteur"
    ACHETEUR_PRO = "acheteur_pro"
    ADMIN = "admin"


class User(db.Model):
    __tablename__ = "users"

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))

    nom = db.Column(db.String(120), nullable=False)
    role = db.Column(db.Enum(UserRole), nullable=False, index=True)

    telephone = db.Column(db.String(20), unique=True, nullable=False)  # ex: +221771234567
    email = db.Column(db.String(120), unique=True, nullable=True)

    password_hash = db.Column(db.String(255), nullable=False)

    region = db.Column(db.String(80), nullable=False)  # ex: Saint-Louis, Ziguinchor, Dakar

    est_verifie = db.Column(db.Boolean, default=False, nullable=False)

    # Photo de profil (data URI base64 ou URL) — optionnelle
    photo_url = db.Column(db.Text, nullable=True)

    # Solde disponible pour les producteurs (fonds libérés après livraison)
    solde = db.Column(db.Float, default=0.0, nullable=False)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relations
    produits = db.relationship("Product", backref="producteur", lazy="dynamic")
    commandes = db.relationship(
        "Order", backref="acheteur", lazy="dynamic", foreign_keys="Order.id_acheteur"
    )

    def set_password(self, mot_de_passe: str) -> None:
        self.password_hash = generate_password_hash(mot_de_passe)

    def check_password(self, mot_de_passe: str) -> bool:
        return check_password_hash(self.password_hash, mot_de_passe)

    def to_dict(self):
        return {
            "id": self.id,
            "nom": self.nom,
            "role": self.role.value if self.role else None,
            "telephone": self.telephone,
            "email": self.email,
            "region": self.region,
            "est_verifie": self.est_verifie,
            "photo_url": self.photo_url,
            "solde": self.solde,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

    def __repr__(self):
        return f"<User {self.nom} ({self.role})>"
