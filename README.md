# Omnia — MVP

Plateforme B2B d'approvisionnement agricole numérique au Sénégal.
Backend Flask / SQLAlchemy servant l'API REST, et frontend React (Vite)
mobile-first consommant cette API, conformes aux spécifications
techniques du MVP (v1.0).

## Frontend (`frontend/`)

SPA React + Vite couvrant trois espaces, selon le rôle de l'utilisateur
connecté (`role` du modèle `User`) :

- **Acheteur professionnel** (`acheteur_pro`) : les 6 écrans du prototype
  (`pp.jpeg`) — catalogue, fiche produit, paiement séquestre (Wave /
  Orange Money), confirmation, suivi de livraison (timeline 5 étapes),
  profil (dashboard économies/producteurs suivis).
- **Producteur** (`producteur`) : espace `/espace-producteur` — solde
  disponible, liste de ses produits (avec photo), formulaire de
  publication (nom, prix, région, photo…).
- **Opérateur / admin** (`admin`) : tableau de bord `/operateur` en plein
  écran — tables complètes Utilisateurs, Produits, Commandes & livraisons.

Photos produit et photo de profil sont optionnelles, envoyées comme data
URI base64 (`photo_url`, colonne `TEXT`) — pas de stockage fichier
séparé dans ce MVP. Chaque carte produit affiche un badge avatar du
producteur (photo ou initiales) ; la fiche produit affiche un bloc
« profil producteur » cliquable qui ouvre `/producteurs/:id` (photo,
région, badge vérifié, liste de ses produits actifs).

Inscription libre pour les deux premiers rôles sur `/inscription`
(`POST /api/users`) ; le rôle `admin` n'est pas auto-inscriptible (créé
via `seed.py`). Connexion par téléphone **+ mot de passe**
(`POST /api/auth/login`) — mot de passe haché côté serveur
(`werkzeug.security`), jamais renvoyé par l'API. Redirection automatique
vers l'espace correspondant au rôle après connexion.

Améliorations UX de cette itération :
- Champ mot de passe avec bouton afficher/masquer (`PasswordInput`),
  sur connexion et inscription.
- Inscription : confirmation de mot de passe avec erreur affichée en
  temps réel si les deux ne correspondent pas, indication de longueur
  minimale, bouton désactivé tant que le formulaire n'est pas valide.
- Correction : la photo de profil uploadée s'affiche désormais partout
  (page Profil, liste "producteurs suivis", espace producteur) — avant
  cette itération, seules les initiales étaient affichées même quand une
  photo existait.
- Bloc "profil producteur" sur la fiche produit rendu accessible au
  clavier (`role="button"`, `tabIndex`, gestion de la touche Entrée).
- `aria-label` sur les boutons icône-seule (retour, +/− quantité, upload
  photo) pour les lecteurs d'écran.
- Champs téléphone en `type="tel"` (clavier numérique mobile) et
  `autoComplete` correct sur tous les champs (tel, name, email,
  new-password, current-password) pour l'auto-remplissage navigateur.
- Autofocus sur le premier champ des formulaires de connexion/inscription.

Idées non implémentées pour une prochaine itération (hors scope de
cette demande, mais identifiées pendant l'audit UX) : mot de passe
oublié, limitation du nombre de tentatives de connexion, édition de la
photo de profil après inscription, notifications de succès (toasts)
après les actions, session/JWT avec expiration au lieu du simple id en
`localStorage`.

```bash
cd frontend
npm install
npm run dev   # http://localhost:5173, proxy /api vers http://127.0.0.1:5000
```

Comptes de démonstration (créés par `seed.py`) :

| Rôle       | Nom           | Téléphone        | Mot de passe |
|------------|---------------|-------------------|--------------|
| Acheteur   | Aïda Ndiaye   | `+221774445566`   | `omnia123`   |
| Producteur | Moussa Diallo | `+221771112233`   | `omnia123`   |
| Opérateur  | Admin Omnia   | `+221770001122`   | `omnia123`   |

## Structure du projet

```
omnia/
├── app/
│   ├── __init__.py          # Application factory (create_app)
│   ├── config.py            # Configuration par environnement
│   ├── extensions.py        # db, migrate, cors
│   ├── models/
│   │   ├── user.py          # User (producteur, acheteur_pro, admin)
│   │   ├── product.py       # Product (+ pourcentage_economie)
│   │   └── order.py         # Order (statuts, timeline, paiement)
│   ├── routes/
│   │   ├── products.py      # GET/POST /api/products
│   │   ├── orders.py        # POST /api/orders, PATCH .../status
│   │   ├── payments.py      # Simulation Wave / Orange Money + séquestre
│   │   └── buyers.py        # GET /api/buyers/<id>/stats
│   ├── services/
│   │   ├── pricing.py       # Calcul du % d'économie
│   │   ├── logistics.py     # Règle de la collecte de nuit (20h/13h)
│   │   └── escrow.py        # marquer_paye_sequestre, liberer_fonds
│   └── utils/
│       └── validators.py    # Validation téléphone SN, montants
├── tests/
├── migrations/               # Généré par Flask-Migrate (flask db init)
├── seed.py                   # Données de démonstration
├── run.py                    # Point d'entrée
├── requirements.txt
└── .env.example
```

## Démarrage rapide

```bash
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt

cp .env.example .env   # puis ajuster les valeurs si besoin

# Peupler la base avec des données de démonstration
python seed.py

# Lancer le serveur
python run.py
```

L'API est servie sur `http://127.0.0.1:5000`.

## Endpoints principaux

| Méthode | Route                                   | Description                                    |
|---------|------------------------------------------|-------------------------------------------------|
| GET     | `/api/health`                            | Ping de santé du service                        |
| GET     | `/api/products`                          | Catalogue produits (filtres `region`, `producteur_id`) |
| GET     | `/api/products/<id>`                     | Fiche produit                                    |
| POST    | `/api/products`                          | Création d'un produit (`photo_url` optionnel)    |
| GET     | `/api/users`                             | Recherche/liste utilisateurs (filtres `telephone`, `role`) — back-office |
| POST    | `/api/users`                             | Inscription (acheteur_pro ou producteur, `password` requis) |
| GET     | `/api/users/<id>`                        | Profil utilisateur                               |
| POST    | `/api/auth/login`                        | Connexion par téléphone + mot de passe           |
| GET     | `/api/orders`                            | Liste des commandes (filtres `id_acheteur`, `statut`) |
| POST    | `/api/orders`                            | Créer une commande (programme la collecte de nuit)|
| GET     | `/api/orders/<id>`                       | Détail commande + timeline logistique            |
| PATCH   | `/api/orders/<id>/status`                | Faire avancer la commande dans la timeline       |
| POST    | `/api/payments/initiate`                 | Simule un paiement Wave / Orange Money → séquestre |
| POST    | `/api/payments/confirm-reception/<id>`   | Confirme la réception → libère les fonds         |
| GET     | `/api/buyers/<id>/stats`                 | Dashboard acheteur (commandes, économies, producteurs suivis) |

## Logique métier clé

- **Collecte de nuit** (`app/services/logistics.py`) : si la commande est
  passée avant `NIGHT_COLLECTION_CUTOFF_HOUR` (20h par défaut), la collecte
  chez le producteur est programmée le soir même à 22h30, avec arrivée à
  l'entrepôt de Dakar le lendemain à 13h00. Passé cette heure, tout le
  cycle est décalé d'un jour.
- **Séquestre** (`app/services/escrow.py`) : le paiement place la commande
  en statut `paye_sequestre` — l'argent reste bloqué sur la plateforme.
  `liberer_fonds(order_id)` ne transfère l'argent au solde du producteur
  que lorsque la commande atteint le statut `livre_fonds_liberes`
  (déclenché par l'action "Confirmer la réception" côté acheteur).
- **Machine à états** (`app/routes/orders.py`) : les transitions de statut
  autorisées sont contrôlées explicitement pour empêcher qu'une commande
  saute une étape (ex: passer directement de `en_attente` à
  `livre_fonds_liberes`).

## Prochaines étapes suggérées

- Remplacer le `localStorage` (id utilisateur en clair) par une vraie
  session/JWT avec expiration, et vérifier les rôles côté serveur sur
  chaque route (actuellement seul le mot de passe est vérifié à la
  connexion — une fois l'id obtenu, rien n'empêche côté API d'appeler
  les routes producteur/admin avec l'id de quelqu'un d'autre).
- Remplacer la simulation de paiement par les vraies API Wave Checkout /
  Orange Money Web Payment.
- Générer les migrations réelles avec `flask db init/migrate/upgrade`.
- Étendre les tests automatisés (`tests/`) aux nouvelles routes
  (inscription, produits admin, opérateur).
