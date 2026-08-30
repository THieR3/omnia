def calculer_pourcentage_economie(prix_marche: float, prix_omnia: float) -> float:
    """
    Economie (%) = ((Prix Marché - Prix Omnia) / Prix Marché) * 100

    Retourne 0.0 si le prix marché est nul ou négatif (évite la division par zéro).
    """
    if not prix_marche or prix_marche <= 0:
        return 0.0
    economie = ((prix_marche - prix_omnia) / prix_marche) * 100
    return round(economie, 2)


def calculer_montant_economise(prix_marche: float, prix_omnia: float, quantite: float) -> float:
    """Montant total économisé (en FCFA) pour une quantité donnée."""
    return round((prix_marche - prix_omnia) * quantite, 2)
