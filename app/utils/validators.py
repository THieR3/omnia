import re

TELEPHONE_SN_REGEX = re.compile(r"^\+221\d{9}$")


def est_telephone_senegal_valide(telephone: str) -> bool:
    """Valide un numéro sénégalais au format +221XXXXXXXXX."""
    if not telephone:
        return False
    return bool(TELEPHONE_SN_REGEX.match(telephone))


def est_montant_positif(valeur) -> bool:
    try:
        return float(valeur) > 0
    except (TypeError, ValueError):
        return False


MOT_DE_PASSE_LONGUEUR_MIN = 6


def est_mot_de_passe_valide(mot_de_passe: str) -> bool:
    """Règle MVP : au moins 6 caractères. À durcir avant mise en production."""
    return bool(mot_de_passe) and len(mot_de_passe) >= MOT_DE_PASSE_LONGUEUR_MIN
