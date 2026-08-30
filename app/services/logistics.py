from datetime import datetime, timedelta, time


def planifier_collecte_nuit(
    heure_commande: datetime,
    heure_limite: int = 20,
    heure_arrivee_entrepot: int = 13,
) -> dict:
    """
    Applique la règle métier de la "collecte de nuit" :

    - Si la commande est passée AVANT `heure_limite` (20h00 par défaut),
      la collecte est programmée le soir même, et la livraison à
      l'entrepôt de Dakar est prévue le LENDEMAIN à `heure_arrivee_entrepot`
      (13h00 par défaut).
    - Si la commande est passée APRES l'heure limite, tout le cycle est
      décalé d'un jour : collecte le soir suivant, livraison le
      surlendemain à 13h00.

    Args:
        heure_commande: datetime de la commande (ex: datetime.utcnow()).
        heure_limite: heure limite (0-23) pour bénéficier du cycle du
            lendemain. Correspond à NIGHT_COLLECTION_CUTOFF_HOUR.
        heure_arrivee_entrepot: heure cible d'arrivée à l'entrepôt (0-23).

    Returns:
        dict avec les datetimes:
            - date_collecte_prevue : soir de la collecte chez le producteur
            - date_livraison_prevue : arrivée prévue à l'entrepôt de Dakar
            - dans_les_delais : True si la commande a été passée avant l'heure
              limite du jour même
    """
    dans_les_delais = heure_commande.hour < heure_limite

    if dans_les_delais:
        # Collecte le soir même
        jour_collecte = heure_commande.date()
    else:
        # Heure limite dépassée : on décale la collecte au soir suivant
        jour_collecte = (heure_commande + timedelta(days=1)).date()

    # La collecte de nuit est programmée à 22h30 par convention métier
    date_collecte_prevue = datetime.combine(jour_collecte, time(hour=22, minute=30))

    # La livraison à l'entrepôt de Dakar est prévue le lendemain de la collecte
    jour_livraison = date_collecte_prevue.date() + timedelta(days=1)
    date_livraison_prevue = datetime.combine(
        jour_livraison, time(hour=heure_arrivee_entrepot, minute=0)
    )

    return {
        "dans_les_delais": dans_les_delais,
        "date_collecte_prevue": date_collecte_prevue,
        "date_livraison_prevue": date_livraison_prevue,
    }
