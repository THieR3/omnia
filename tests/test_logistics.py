from datetime import datetime

from app.services.logistics import planifier_collecte_nuit
from app.services.pricing import calculer_pourcentage_economie


def test_commande_avant_cutoff_collecte_meme_soir():
    heure_commande = datetime(2026, 7, 18, 18, 0)  # 18h00, avant 20h
    resultat = planifier_collecte_nuit(heure_commande)

    assert resultat["dans_les_delais"] is True
    assert resultat["date_collecte_prevue"].day == 18
    assert resultat["date_livraison_prevue"].day == 19
    assert resultat["date_livraison_prevue"].hour == 13


def test_commande_apres_cutoff_decale_dun_jour():
    heure_commande = datetime(2026, 7, 18, 21, 0)  # 21h00, après 20h
    resultat = planifier_collecte_nuit(heure_commande)

    assert resultat["dans_les_delais"] is False
    assert resultat["date_collecte_prevue"].day == 19
    assert resultat["date_livraison_prevue"].day == 20


def test_calcul_pourcentage_economie():
    assert calculer_pourcentage_economie(600, 450) == 25.0
    assert calculer_pourcentage_economie(0, 450) == 0.0
