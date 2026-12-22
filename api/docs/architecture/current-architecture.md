# Analyse de l'architecture actuelle — Rustine

## 1. Introduction

### 1.1 Présentation du projet

Rustine est une application web destinée à une association de réparation de vélos.

Elle permet aux clients de prendre rendez-vous pour faire réparer leur vélo et de suivre les différentes étapes de la réparation : diagnostic, création d'un devis, acceptation ou refus du devis et suivi de l'état de la réparation.

L'application possède trois rôles utilisateurs :

- `CLIENT` : réserver des rendez-vous et répondre aux devis.
- `MECHANIC` : consulter les rendez-vous qui lui sont affectés, effectuer les diagnostics et créer des devis.
- `MANAGER` : gérer les rendez-vous, les mécaniciens et le stock de pièces.

### 1.2 Objectif de l'analyse

Cette analyse a pour objectif d'étudier l'architecture actuelle du backend avant la migration du système de persistance JSON vers une base de données relationnelle PostgreSQL.

Elle doit permettre de :

- Comprendre l'organisation actuelle du backend.
- Identifier les responsabilités de chaque couche.
- Analyser les dépendances entre les différentes couches.
- Étudier le fonctionnement du Repository Pattern et de l'injection de dépendances.
- Identifier les limites du système de persistance actuel.
- Préparer la future migration vers PostgreSQL.

## 2. Vue d'ensemble de l'architecture

### 2.1 Architecture en couches

Le backend de Rustine utilise une architecture organisée en plusieurs couches.

Chaque couche possède une responsabilité distincte :

- **Presentation** : réception et traitement des requêtes HTTP.
- **Application** : orchestration des opérations et logique métier.
- **Domain** : représentation des concepts métier.
- **Persistence** : accès aux données et gestion de leur stockage.

Cette séparation permet de limiter le couplage entre les différentes responsabilités de l'application.

Elle facilite notamment l'évolution du système de persistance sans nécessiter une modification systématique de la logique métier.

### 2.2 Organisation des dossiers

L'organisation actuelle du backend est la suivante :

```text
api/src/
├── controllers/
├── domain/
├── middlewares/
├── repositories/
├── routes/
├── schemas/
├── services/
└── server.ts
```

**Responsabilités des dossiers :**

| Dossier | Responsabilité |
|---|---|
| `controllers/` | Traitement des requêtes HTTP et construction des réponses. |
| `domain/` | Représentation des concepts métier et des entités. |
| `middlewares/` | Traitements intermédiaires des requêtes, notamment l'authentification et les autorisations. |
| `repositories/` | Accès aux données et abstraction de la persistance. |
| `routes/` | Définition des endpoints et association avec les controllers. |
| `schemas/` | Définition des schémas de validation avec Zod. |
| `services/` | Logique métier et orchestration des opérations. |
| `server.ts` | Initialisation du serveur et assemblage des dépendances. |

### 2.3 Cycle de traitement d'une requête

Le traitement d'une requête suit généralement le parcours suivant :

1. Le frontend Vue.js envoie une requête HTTP à l'API.
2. La route identifie l'endpoint correspondant.
3. Les middlewares et les schémas Zod effectuent les traitements nécessaires, notamment l'authentification, les autorisations et la validation des données.
4. Le controller récupère les informations de la requête.
5. Le controller appelle le service correspondant.
6. Le service exécute la logique métier et sollicite les repositories pour accéder aux données.
7. Le repository effectue les opérations de lecture ou d'écriture dans les fichiers JSON.
8. Le résultat remonte jusqu'au controller, qui construit la réponse HTTP.

Lors de la migration, l'étape de persistance sera remplacée par des opérations réalisées avec Prisma sur PostgreSQL.

### 2.4 Validation des données

La validation des données entrantes est réalisée avec Zod.

Les schémas sont définis dans le dossier