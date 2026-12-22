# Modèle de données relationnel — Rustine

## 1. Introduction

Ce document décrit le modèle de données relationnel cible de l'application Rustine dans le cadre de la migration du stockage JSON vers PostgreSQL avec Prisma ORM.

L'objectif est de définir :
- Les tables et leurs attributs.
- Les relations entre les entités.
- Les clés primaires et étrangères.
- Les contraintes d'intégrité.
- Les règles métier qui doivent être garanties par la base de données.

Le modèle est conçu pour préserver les données historiques, garantir la cohérence des relations et faciliter les évolutions futures de l'application.

## 2. Vue d'ensemble du modèle

Le modèle relationnel du MVP comprend six tables :

| Table | Responsabilité |
|---|---|
| `users` | Comptes clients, mécaniciens et managers |
| `services` | Catalogue des prestations proposées |
| `parts` | Gestion des pièces détachées et du stock |
| `appointments` | Rendez-vous et suivi des réparations |
| `quotes` | Devis associés aux rendez-vous |
| `workstations` | Postes de réparation de l'association |

### 2.1 Diagramme relationnel

```mermaid
erDiagram
    USERS ||--o{ APPOINTMENTS : "client"
    USERS o|--o{ APPOINTMENTS : "mechanic"
    SERVICES ||--o{ APPOINTMENTS : "service"
    WORKSTATIONS o|--o{ APPOINTMENTS : "workstation"
    APPOINTMENTS ||--o| QUOTES : "quote"

    USERS {
        UUID id PK
        VARCHAR email UK
        VARCHAR password_hash
        USER_ROLE role
        BOOLEAN is_active
        TIMESTAMPTZ created_at
    }

    SERVICES {
        VARCHAR id PK
        VARCHAR name UK
        TEXT description
        INTEGER duration
        DECIMAL price
        BOOLEAN is_active
    }

    PARTS {
        VARCHAR id PK
        VARCHAR name
        TEXT description
        INTEGER quantity
        DECIMAL unit_price
        INTEGER minimum_stock
        BOOLEAN is_active
    }

    APPOINTMENTS {
        UUID id PK
        UUID client_id FK
        UUID mechanic_id FK
        VARCHAR service_id FK
        UUID workstation_id FK
        DECIMAL service_price
        TIMESTAMPTZ start_at
        TIMESTAMPTZ end_at
        APPOINTMENT_STATUS status
        REPAIR_STATUS repair_status
        TEXT diagnosis
        TIMESTAMPTZ returned_at
        TIMESTAMPTZ created_at
    }

    QUOTES {
        UUID id PK
        UUID appointment_id FK,UK
        TEXT description
        DECIMAL amount
        QUOTE_STATUS status
        TIMESTAMPTZ created_at
    }

    WORKSTATIONS {
        UUID id PK
        VARCHAR name UK
        BOOLEAN is_active
        TIMESTAMPTZ created_at
    }
```

## 3. Description des tables

### 3.1 users

Cette table centralise les comptes de l'application.

Les rôles sont distingués grâce à un ENUM PostgreSQL. Il n'est donc pas nécessaire de créer une table distincte pour les clients et les mécaniciens dans le MVP.

| Colonne | Type PostgreSQL | Contraintes |
|---|---|---|
| `id` | UUID | PRIMARY KEY |
| `email` | VARCHAR(255) | NOT NULL, UNIQUE |
| `password_hash` | VARCHAR(255) | NOT NULL |
| `role` | USER_ROLE | NOT NULL |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT TRUE |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() |

**Règles métier :**
- Un utilisateur possède un seul rôle : `CLIENT`, `MECHANIC` ou `MANAGER`.
- Une adresse e-mail ne peut être utilisée que par un seul compte.
- Un compte peut être désactivé sans supprimer ses rendez-vous et son historique.
- Le mot de passe est stocké sous forme de hash sécurisé, jamais en clair.

### 3.2 services

Cette table représente le catalogue des prestations proposées par l'association.

| Colonne | Type PostgreSQL | Contraintes |
|---|---|---|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `name` | VARCHAR(255) | NOT NULL, UNIQUE |
| `description` | TEXT | NOT NULL |
| `duration` | INTEGER | NOT NULL, CHECK (duration > 0) |
| `price` | DECIMAL(10,2) | NOT NULL, CHECK (price >= 0) |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT TRUE |

**Règles métier :**
- Le nom d'un service doit être unique.
- La durée doit être strictement positive.
- Le prix ne peut pas être négatif.
- Un service retiré du catalogue est désactivé plutôt que supprimé.
- Un service désactivé ne doit plus être proposé pour les nouvelles réservations.
- Les anciens rendez-vous doivent conserver leur association avec le service.

Le prix du catalogue peut évoluer sans modifier le prix historique des rendez-vous existants.

### 3.3 parts

Cette table représente les pièces détachées disponibles dans l'association.

| Colonne | Type PostgreSQL | Contraintes |
|---|---|---|
| `id` | VARCHAR(255) | PRIMARY KEY |
| `name` | VARCHAR(255) | NOT NULL |
| `description` | TEXT | NOT NULL |
| `quantity` | INTEGER | NOT NULL, CHECK (quantity >= 0) |
| `unit_price` | DECIMAL(10,2) | NOT NULL, CHECK (unit_price >= 0) |
| `minimum_stock` | INTEGER | NOT NULL, CHECK (minimum_stock >= 0) |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT TRUE |

**Règles métier :**
- La quantité disponible ne peut pas être négative.
- Le prix unitaire ne peut pas être négatif.
- Le seuil d'alerte ne peut pas être négatif.
- Plusieurs pièces peuvent avoir le même nom.
- Une pièce retirée du catalogue est désactivée plutôt que supprimée.
- Une quantité égale à zéro signifie que la pièce est en rupture de stock, pas qu'elle est désactivée.

La gestion actuelle du stock repose sur la mise à jour manuelle des quantités. La réservation et la déduction automatiques des pièces ne font pas partie du périmètre actuel.

### 3.4 appointments

Cette table représente les rendez-vous et le suivi des réparations.

| Colonne | Type PostgreSQL | Contraintes |
|---|---|---|
| `id` | UUID | PRIMARY KEY |
| `client_id` | UUID | NOT NULL, FK vers `users.id` |
| `mechanic_id` | UUID | NULL, FK vers `users.id` |
| `service_id` | VARCHAR(255) | NOT NULL, FK vers `services.id` |
| `workstation_id` | UUID | NULL, FK vers `workstations.id` |
| `service_price` | DECIMAL(10,2) | NOT NULL, CHECK (service_price >= 0) |
| `start_at` | TIMESTAMPTZ | NOT NULL |
| `end_at` | TIMESTAMPTZ | NOT NULL |
| `status` | APPOINTMENT_STATUS | NOT NULL, DEFAULT 'PENDING' |
| `repair_status` | REPAIR_STATUS | NOT NULL, DEFAULT 'PENDING' |
| `diagnosis` | TEXT | NULL |
| `returned_at` | TIMESTAMPTZ | NULL |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() |

**Règles métier :**

- Chaque rendez-vous appartient obligatoirement à un client.
- Un rendez-vous est associé à un service existant.
- Le mécanicien peut être affecté ultérieurement.
- Le poste de réparation peut être attribué ultérieurement.
- Le prix du service est enregistré au moment de la réservation afin de préserver l'historique tarifaire.
- Le diagnostic peut être renseigné après la réservation.
- La date de fin doit être postérieure à la date de début.
- Un vélo ne peut être marqué comme restitué que lorsque sa réparation est terminée.

Contraintes :

```sql
CHECK (end_at > start_at);

CHECK (
    service_price >= 0
);

CHECK (
    returned_at IS NULL
    OR repair_status = 'COMPLETED'
);
```

**Affectation des postes :**

L'application attribue automatiquement un poste disponible lors de la réservation. Le manager peut également modifier manuellement cette affectation.

Une vérification de disponibilité est nécessaire avant toute affectation ou réaffectation.

Un rendez-vous annulé conserve son `workstation_id` afin de préserver son historique, mais ne doit plus bloquer le poste pour les réservations futures.

### 3.5 quotes

Cette table représente les devis proposés aux clients après le diagnostic.

| Colonne | Type PostgreSQL | Contraintes |
|---|---|---|
| `id` | UUID | PRIMARY KEY |
| `appointment_id` | UUID | NOT NULL, UNIQUE, FK vers `appointments.id` |
| `description` | TEXT | NOT NULL |
| `amount` | DECIMAL(10,2) | NOT NULL, CHECK (amount > 0) |
| `status` | QUOTE_STATUS | NOT NULL, DEFAULT 'PENDING' |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() |

**Règles métier :**
- Un devis appartient obligatoirement à un rendez-vous.
- Un rendez-vous peut avoir zéro ou un devis.
- Un rendez-vous ne peut pas avoir plusieurs devis.
- Un devis doit posséder un montant strictement positif.
- Un devis conserve son statut et son montant historique.

La contrainte `UNIQUE` sur `appointment_id` garantit l'unicité du devis par rendez-vous.

### 3.6 workstations

Cette table représente les postes de réparation disponibles dans l'association.

| Colonne | Type PostgreSQL | Contraintes |
|---|---|---|
| `id` | UUID | PRIMARY KEY |
| `name` | VARCHAR(100) | NOT NULL, UNIQUE |
| `is_active` | BOOLEAN | NOT NULL, DEFAULT TRUE |
| `created_at` | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() |

**Règles métier :**
- Chaque poste possède un nom unique.
- Un poste peut être désactivé par le manager.
- La désactivation d'un poste nécessite de traiter ses rendez-vous futurs.
- Les rendez-vous futurs doivent être réaffectés à des postes disponibles.
- Si aucune réaffectation n'est possible, la désactivation est bloquée.
- Les anciens rendez-vous conservent leur affectation historique.

Trois postes seront initialement créés lors de l'initialisation des données. Le modèle ne limite cependant pas le nombre de postes à trois, afin de permettre une évolution ultérieure.

## 4. Types ENUM PostgreSQL

Les ENUM permettent de limiter les valeurs possibles des colonnes de statut.

### 4.1 USER_ROLE

```sql
CREATE TYPE user_role AS ENUM (
    'CLIENT',
    'MECHANIC',
    'MANAGER'
);
```

### 4.2 APPOINTMENT_STATUS

```sql
CREATE TYPE appointment_status AS ENUM (
    'PENDING',
    'CONFIRMED',
    'CANCELLED',
    'COMPLETED'
);
```

### 4.3 REPAIR_STATUS

```sql
CREATE TYPE repair_status AS ENUM (
    'PENDING',
    'IN_PROGRESS',
    'COMPLETED'
);
```

### 4.4 QUOTE_STATUS

```sql
CREATE TYPE quote_status AS ENUM (
    'PENDING',
    'ACCEPTED',
    'REFUSED'
);
```

Les statuts du rendez-vous et de la réparation sont distincts car ils représentent deux cycles de vie différents.

## 5. Relations et clés étrangères

| Relation | Cardinalité | Comportement |
|---|---|---|
| `users` → `appointments` (client) | 1:N | Un client peut posséder plusieurs rendez-vous |
| `users` → `appointments` (mécanicien) | 1:N | Un mécanicien peut être affecté à plusieurs rendez-vous |
| `services` → `appointments` | 1:N | Un service peut être utilisé dans plusieurs rendez-vous |
| `workstations` → `appointments` | 1:N | Un poste peut être affecté à plusieurs rendez-vous successifs |
| `appointments` → `quotes` | 1:0..1 | Un rendez-vous peut avoir zéro ou un devis |

Les clés étrangères utilisent `ON DELETE RESTRICT` afin d'éviter la suppression accidentelle de données encore référencées.

Les utilisateurs, services et postes sont désactivés plutôt que supprimés lorsqu'ils possèdent un historique à préserver.

### 5.1 Conservation des données personnelles

La désactivation d'un compte (`is_active = false`) permet de bloquer son utilisation sans supprimer immédiatement son historique.

Cette approche ne dispense pas de respecter le RGPD :
- Les durées de conservation doivent être définies.
- Les demandes d'effacement doivent être traitées.
- Certaines données peuvent nécessiter une anonymisation lorsque leur conservation historique reste justifiée.

La désactivation et l'anonymisation doivent être considérées comme deux opérations différentes.

## 6. Contraintes d'intégrité et concurrence

### 6.1 Contraintes SQL

Les contraintes suivantes doivent être garanties par PostgreSQL :

| Contrainte | Objectif |
|---|---|
| `PRIMARY KEY` | Identifier chaque enregistrement |
| `FOREIGN KEY` | Garantir l'existence des relations |
| `NOT NULL` | Interdire les valeurs obligatoires manquantes |
| `UNIQUE` | Empêcher les doublons sur les champs concernés |
| `CHECK` | Garantir certaines règles de cohérence |
| `ENUM` | Limiter les valeurs autorisées des statuts |

### 6.2 Prévention des réservations simultanées

Deux rendez-vous ne doivent pas occuper le même poste sur des périodes qui se chevauchent.

Une simple vérification dans `AppointmentService` ne suffit pas à protéger la base contre deux réservations concurrentes.

Une contrainte d'exclusion PostgreSQL est envisagée :

```sql
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE appointments
ADD CONSTRAINT no_overlapping_workstation_appointments
EXCLUDE USING GIST (
    workstation_id WITH =,
    tstzrange(start_at, end_at, '[)') WITH &&
)
WHERE (
    workstation_id IS NOT NULL
    AND status <> 'CANCELLED'
);
```

Cette contrainte :
- Empêche deux rendez-vous actifs de se chevaucher sur un même poste.
- Autorise deux rendez-vous consécutifs lorsque l'un se termine exactement au début de l'autre.
- Ignore les rendez-vous annulés.
- Autorise temporairement un rendez-vous sans poste affecté.

Cette contrainte devra être intégrée et testée dans une migration SQL personnalisée, car elle utilise des fonctionnalités PostgreSQL qui ne sont pas entièrement exprimées par le schéma Prisma standard.

## 7. Choix techniques

### 7.1 UUID et identifiants textuels

Les identifiants des utilisateurs, rendez-vous, devis et postes sont prévus en UUID.

Les identifiants des services et des pièces sont prévus en `VARCHAR(255)` afin de préserver les identifiants textuels existants, notamment les slugs.

Ce choix devra être confirmé lors de l'analyse des fichiers JSON avant la migration.

### 7.2 Dates et fuseaux horaires

Les dates sont stockées avec le type `TIMESTAMPTZ`.

Cela permet de conserver des instants cohérents indépendamment du fuseau horaire du serveur ou du client.

### 7.3 Montants financiers

Les montants utilisent `DECIMAL(10,2)` plutôt que `FLOAT`.

Ce choix évite les approximations binaires des nombres flottants pour les valeurs monétaires.

### 7.4 Prix historiques

Le prix du service est copié dans `appointments.service_price` au moment de la réservation.

Une modification ultérieure du prix dans `services` ne modifie donc pas les anciens rendez-vous.

## 8. Évolutions futures hors MVP

Les fonctionnalités suivantes ne font pas partie du modèle relationnel initial, mais pourront être étudiées ultérieurement.

| Évolution | Description |
|---|---|
| `stock_movements` | Historique des entrées, sorties et ajustements de stock |
| Réservation de pièces | Réserver les pièces lors de l'acceptation d'un devis |
| Déduction automatique | Déduire les quantités lorsque la réparation est terminée |
| Historique des affectations | Conserver les changements de mécaniciens et de postes |
| `quote_parts` | Associer plusieurs pièces et quantités à un devis |
| Références fournisseurs | Ajouter une référence commerciale unique aux pièces |

Ces évolutions ne doivent pas retarder la migration initiale.

## 9. Points à vérifier avant l'implémentation Prisma

Avant de créer le schéma Prisma, les éléments suivants devront être vérifiés :

- Les types et formats réels des identifiants dans `users.json`, `services.json`, `parts.json`, `appointments.json` et `quotes.json`.
- La compatibilité des identifiants entre les relations existantes.
- La présence de doublons dans les données, notamment les deux pièces portant actuellement le nom « Pneu VTT 26 pouces ».
- La compatibilité des statuts JSON avec les ENUM PostgreSQL.
- L'ajout de `service_price` et `workstation_id` dans le modèle de domaine et les données existantes si ces propriétés ne sont pas encore présentes.
- La stratégie de migration des données existantes vers les nouvelles colonnes.

Aucune conversion automatique des identifiants textuels en UUID ne doit être réalisée sans stratégie de correspondance et de migration.

## 10. Conclusion

Ce modèle relationnel fournit une base structurée pour la migration de Rustine vers PostgreSQL.

Il vise à garantir :
- La cohérence des relations entre les entités.
- La conservation de l'historique des rendez-vous et des réparations.
- La fiabilité des données financières et du stock.
- La prévention des conflits de réservation.
- La possibilité de faire évoluer l'application sans introduire prématurément des fonctionnalités supplémentaires.

L'implémentation sera réalisée progressivement avec Prisma ORM, en conservant une séparation entre le domaine métier, les services applicatifs et l'infrastructure de persistance.