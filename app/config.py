import os
from datetime import timezone, timedelta

basedir = os.path.abspath(os.path.dirname(os.path.dirname(__file__)))


class Config:
    """Configuration de base, commune à tous les environnements."""

    SECRET_KEY = os.environ.get("SECRET_KEY", "change-moi-en-production")

    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", f"sqlite:///{os.path.join(basedir, 'omnia.db')}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Providers de paiement mobile money
    WAVE_API_KEY = os.environ.get("WAVE_API_KEY")
    ORANGE_MONEY_API_KEY = os.environ.get("ORANGE_MONEY_API_KEY")

    # Règle métier : heure limite pour bénéficier de la collecte de nuit
    NIGHT_COLLECTION_CUTOFF_HOUR = int(
        os.environ.get("NIGHT_COLLECTION_CUTOFF_HOUR", 20)
    )

    # Heure d'arrivée cible à l'entrepôt de Dakar le lendemain
    WAREHOUSE_ARRIVAL_HOUR = 13

    # Fuseau horaire Sénégal (UTC, pas de décalage été/hiver)
    TIMEZONE = timezone(timedelta(hours=0))


class DevelopmentConfig(Config):
    DEBUG = True


class ProductionConfig(Config):
    DEBUG = False


class TestingConfig(Config):
    TESTING = True
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"


config_by_name = {
    "development": DevelopmentConfig,
    "production": ProductionConfig,
    "testing": TestingConfig,
}
