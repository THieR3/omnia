"""
Script de seed : crée des données de démonstration (producteurs, acheteurs,
produits) pour tester rapidement l'API en local.

Usage : python seed.py
"""
from dotenv import load_dotenv

load_dotenv()

from app import create_app  # noqa: E402
from app.extensions import db  # noqa: E402
from app.models.user import User, UserRole
from app.models.product import Product

app = create_app("development")

# Mot de passe partagé par tous les comptes de démonstration (MVP only —
# ne jamais faire ça en production).
DEMO_PASSWORD = "omnia123"

with app.app_context():
    db.drop_all()
    db.create_all()

    producteur = User(
        nom="Moussa Diallo",
        role=UserRole.PRODUCTEUR,
        telephone="+221771112233",
        email="moussa.diallo@example.com",
        region="Saint-Louis",
        est_verifie=True,
    )
    producteur.set_password(DEMO_PASSWORD)

    acheteuse = User(
        nom="Aïda Ndiaye",
        role=UserRole.ACHETEUR_PRO,
        telephone="+221774445566",
        email="aida.ndiaye@example.com",
        region="Dakar",
        est_verifie=True,
    )
    acheteuse.set_password(DEMO_PASSWORD)

    admin = User(
        nom="Admin Omnia",
        role=UserRole.ADMIN,
        telephone="+221770001122",
        email="admin@omnia.sn",
        region="Dakar",
        est_verifie=True,
    )
    admin.set_password(DEMO_PASSWORD)

    db.session.add_all([producteur, acheteuse, admin])
    db.session.commit()

    riz = Product(
        nom="Riz local premium",
        description="Riz cultivé et transformé dans la vallée du fleuve Sénégal.",
        prix_omnia=450,
        prix_marche=600,
        unite="kg",
        region_origine="Saint-Louis",
        quantite_disponible=500,
        id_producteur=producteur.id,
    )

    mangues = Product(
        nom="Mangues Kent",
        description="Mangues fraîchement récoltées.",
        prix_omnia=350,
        prix_marche=500,
        unite="kg",
        region_origine="Ziguinchor",
        quantite_disponible=200,
        id_producteur=producteur.id,
    )

    db.session.add_all([riz, mangues])
    db.session.commit()

    print("Base de données peuplée avec succès.")
    print(f"Mot de passe (tous les comptes démo) : {DEMO_PASSWORD}")
    print(f"Producteur : {producteur.id}")
    print(f"Acheteuse  : {acheteuse.id}")
    print(f"Produit riz    : {riz.id} (économie {riz.pourcentage_economie}%)")
    print(f"Produit mangues: {mangues.id} (économie {mangues.pourcentage_economie}%)")
