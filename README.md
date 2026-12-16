# Rustine – Application de gestion d'un atelier de réparation de vélos

## 1. Présentation du projet

Rustine est une application web développée dans le cadre du projet CDA (Concepteur Développeur d'Applications).

Elle répond aux besoins d'une association de réparation de vélos souhaitant centraliser la gestion de son activité : prise de rendez-vous, suivi des réparations, gestion des devis et consultation du catalogue de prestations.

L'application distingue trois types d'utilisateurs :

- **CLIENT** : consulte les prestations, prend rendez-vous et suit ses réparations.
- **MECHANIC** : consulte les rendez-vous qui lui sont attribués, réalise les diagnostics, crée des devis et suit les réparations.
- **MANAGER** : dispose des fonctionnalités de gestion de l'association et de son activité.

## 2. Fonctionnalités réalisées

### Authentification et gestion des utilisateurs

- Inscription des clients.
- Connexion et déconnexion.
- Authentification par JWT.
- Gestion des rôles : CLIENT, MECHANIC et MANAGER.
- Mots de passe protégés par hachage avec Argon2.
- Création automatique des comptes de démonstration au démarrage de l'API.

### Espace client

- Consultation du catalogue de prestations.
- Prise de rendez-vous.
- Consultation de ses rendez-vous.
- Consultation des diagnostics et des devis.
- Acceptation ou refus d'un devis.
- Suivi de l'avancement de la réparation.

### Espace mécanicien

- Consultation des rendez-vous.
- Réalisation d'un diagnostic.
- Création d'un devis associé à un rendez-vous.
- Consultation du statut des devis : en attente, accepté ou refusé.
- Mise à jour du statut d'une réparation.
- Restitution du vélo au client.

### Gestion des données

- Persistance des données au format JSON.
- Organisation des accès aux données avec le modèle Repository.
- Conservation des données après redémarrage des conteneurs grâce à un volume Docker nommé.

## 3. Technologies utilisées

| Partie | Technologies |
|---|---|
| Frontend | Vue 3, TypeScript |
| Interface | Tailwind CSS, Naive UI |
| Routage | Vue Router |
| Backend | Node.js, Fastify |
| Validation | Zod |
| Authentification | JWT, Jose |
| Sécurité des mots de passe | Argon2 |
| Persistance | Fichiers JSON |
| Conteneurisation | Docker, Docker Compose |
| Serveur web | Nginx |

## 4. Architecture du projet

Le projet est organisé sous la forme d'un monorepo comprenant deux applications principales.

```text
rustine/
├── api/
│   ├── src/
│   │   ├── controllers/
│   │   ├── domain/
│   │   ├── repositories/
│   │   ├── routes/
│   │   └── services/
│   ├── data/
│   ├── Dockerfile
│   └── .env.example
│
├── web/
│   ├── src/
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── compose.yaml
└── README.md
```

### Backend

Le backend repose sur une architecture en couches :

- **Routes** : définition des endpoints HTTP.
- **Controllers** : réception et traitement des requêtes HTTP.
- **Services** : logique métier.
- **Repositories** : accès et persistance des données.
- **Domain** : modèles et objets métier.

### Frontend

Le frontend est développé avec Vue 3 et TypeScript. Il communique avec l'API REST et propose des interfaces adaptées aux différents rôles.

## 5. Installation et lancement

### Prérequis

- Docker
- Docker Compose

Aucune installation locale de Node.js n'est nécessaire pour lancer l'application avec Docker.

### Configuration

Créer le fichier `api/.env` à partir du modèle `api/.env.example` :

```bash
cp api/.env.example api/.env
```

Renseigner les variables nécessaires :

```env
NODE_ENV=production
JWT_SECRET=your-secret-key
```

Générer un secret JWT suffisamment robuste avec :

```bash
openssl rand -base64 48
```

Ne jamais partager ni versionner le fichier `api/.env`.

### Démarrage

Depuis la racine du projet, exécuter :

```bash
docker compose up --build -d
```

Cette commande construit les images et démarre les conteneurs en arrière-plan.

### Accès à l'application

| Service | Adresse |
|---|---|
| Application web | http://localhost:8080 |
| API | http://localhost:3000 |
| Vérification de l'API | http://localhost:3000/health |

### Gestion des conteneurs

Consulter l'état des services :

```bash
docker compose ps
```

Consulter les logs :

```bash
docker compose logs -f
```

Arrêter les services :

```bash
docker compose down
```

Les données sont conservées dans le volume Docker `rustine-data`.

**Attention :** ne pas utiliser `docker compose down -v` si l'on souhaite conserver les données, car cette commande supprime également les volumes.

## 6. Comptes de démonstration

Les comptes suivants sont créés automatiquement au démarrage de l'API s'ils n'existent pas déjà.

| Rôle | Identifiant | Mot de passe |
|---|---|---|
| MANAGER | manager@rustine.fr | RustineDemo2026! |
| MECHANIC | mechanic1@rustine.fr | RustineDemo2026! |
| MECHANIC | mechanic2@rustine.fr | RustineDemo2026! |
| MECHANIC | mechanic3@rustine.fr | RustineDemo2026! |

### Compte client

Un compte CLIENT peut être créé directement depuis la page d'inscription de l'application.

Les inscriptions publiques attribuent automatiquement le rôle CLIENT.

Ces comptes sont exclusivement destinés aux démonstrations et aux tests.

## 7. Fonctionnalités restantes et limites connues

L'application constitue un MVP fonctionnel. Certaines fonctionnalités pourront être approfondies dans une version ultérieure :

- Remplacement de la persistance JSON par une base de données relationnelle PostgreSQL.
- Amélioration de la gestion du stock et des pièces détachées.
- Amélioration de la planification des rendez-vous et de la gestion des trois postes de réparation.
- Renforcement des tests automatisés.
- Amélioration du suivi et de la traçabilité des opérations.
- Amélioration de l'interface et de l'expérience utilisateur.

## 8. Sécurité

Plusieurs mesures de sécurité sont intégrées :

- Hachage des mots de passe avec Argon2.
- Authentification par JWT.
- Validation des données entrantes avec Zod.
- Séparation des rôles et des fonctionnalités.
- Externalisation des secrets dans des variables d'environnement.
- Exclusion des fichiers sensibles du dépôt Git grâce au `.gitignore`.

## 9. Évolutions possibles

Les évolutions envisagées comprennent notamment :

- Mise en place d'une base de données PostgreSQL.
- Gestion avancée des stocks et des mouvements de pièces.
- Optimisation de l'affectation des mécaniciens et des créneaux.
- Ajout de notifications concernant les rendez-vous et les devis.
- Déploiement sur un environnement de production.

---

**Projet réalisé dans le cadre de la formation CDA – Concepteur Développeur d'Applications.**