# Audit des entités métier

## 1. Objectif

Cet audit s'inscrit dans le ticket **T40 — Refactor Domain Entities** de la phase EC3 — Domain & Repository Refactoring.

Son objectif est de vérifier que les entités métier de l'application Rustine restent indépendantes des technologies de persistance, notamment Prisma et PostgreSQL.

Cette indépendance permet de préserver les règles métier et les modèles du domaine sans les coupler à une infrastructure technique particulière.

## 2. Périmètre de l'audit

Les cinq entités présentes dans `api/src/domain/` ont été examinées :

| Fichier | Entité | Responsabilité |
|---|---|---|
| `appointment.ts` | `Appointment` | Représenter un rendez-vous et son état de réparation. |
| `user.ts` | `User` | Représenter un utilisateur et son rôle. |
| `service.ts` | `Service` | Représenter une prestation proposée par l'association. |
| `part.ts` | `Part` | Représenter une pièce disponible dans le stock. |
| `quote.ts` | `Quote` | Représenter un devis associé à un rendez-vous. |

## 3. Vérification de l'indépendance du domaine

Les vérifications ont porté sur les points suivants :

### 3.1 Absence de dépendance à Prisma

Une recherche globale dans `api/src/` a été effectuée afin d'identifier les imports ou références à Prisma.

Résultat : aucune dépendance à Prisma n'a été détectée dans le code source.

Les entités utilisent exclusivement des types TypeScript standards et ne dépendent d'aucun type généré par Prisma.

### 3.2 Absence de dépendance à PostgreSQL

Les entités ne contiennent aucune référence directe à PostgreSQL, à ses types spécifiques ou à des mécanismes de connexion à la base de données.

Elles représentent uniquement les données et concepts métier nécessaires à l'application.

### 3.3 Séparation des responsabilités

Les entités sont regroupées dans le dossier `domain/`, distinct des autres couches applicatives :

- `controllers/` : gestion des requêtes HTTP et des réponses.
- `services/` : orchestration des opérations applicatives.
- `repositories/` : définition des contrats de persistance et implémentations.
- `domain/` : représentation des concepts métier.

Les services et repositories dépendent des entités métier, et non l'inverse.

Cette organisation respecte le principe de dépendance vers le domaine.

## 4. Utilisation des entités

Les entités sont utilisées dans les services applicatifs et les repositories.

Les services construisent les objets métier à l'aide de leurs constructeurs, tandis que les repositories les utilisent comme types de données retournées.

Les repositories JSON existants reconstruisent également certaines instances à partir des données persistées.

Cette organisation permet de conserver les mêmes modèles métier indépendamment du mécanisme de stockage utilisé.

## 5. Vérification technique

Une vérification TypeScript a été effectuée avec la commande suivante :

```bash
cd api
npm run type-check
```

**Résultat :** aucune erreur de typage détectée.

Les entités existantes restent compatibles avec les services et repositories actuels.

## 6. Points de vigilance identifiés

L'audit n'a pas révélé de dépendance technique nécessitant un refactoring immédiat.

Certains choix de représentation devront néanmoins être pris en compte lors des prochaines étapes de migration :

- **Dates :** les dates sont actuellement représentées sous forme de chaînes de caractères (`string`). Leur conversion depuis et vers les types utilisés par PostgreSQL devra être gérée dans la couche de mapping.
- **Montants :** les prix et montants sont représentés par des nombres JavaScript (`number`). Leur conversion vers un type décimal en base de données devra être maîtrisée afin d'éviter les problèmes de précision.
- **Règles métier :** les entités contiennent principalement des propriétés et des constructeurs. Les règles métier doivent rester indépendantes des mécanismes de persistance.

Ces observations ne constituent pas des non-conformités à l'indépendance vis-à-vis de Prisma.

## 7. Conclusion

L'audit confirme que les cinq entités métier (`User`, `Appointment`, `Service`, `Part` et `Quote`) sont déjà indépendantes de Prisma et de PostgreSQL.

Aucune modification structurelle n'est nécessaire pour atteindre l'objectif du ticket T40.

Le choix a donc été fait de conserver les entités existantes afin d'éviter un refactoring artificiel et de préserver le fonctionnement actuel de l'application.

**T40 — Refactor Domain Entities : objectif atteint.**

La prochaine étape consiste à examiner les contrats des repositories dans le cadre du ticket **T41 — Refactor Repository Contracts**, afin de préparer leur adaptation à la persistance relationnelle avec Prisma.