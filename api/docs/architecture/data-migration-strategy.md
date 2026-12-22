

# Stratégie de migration des données JSON

## 1. Objectif

Ce document définit la stratégie de migration des données actuellement stockées dans des fichiers JSON vers une base de données relationnelle PostgreSQL, en utilisant Prisma ORM.

La migration doit préserver les données existantes, maintenir les relations entre les entités et éviter d'introduire des informations historiques incorrectes.

## 2. Sources de données

Les fichiers JSON actuels sont stockés dans le répertoire `api/data/`.

| Fichier | Nombre d'enregistrements |
|---|---:|
| `users.json` | 23 |
| `services.json` | 5 |
| `parts.json` | 8 |
| `appointments.json` | 9 |
| `quotes.json` | 5 |
| **Total** | **50** |

Aucun fichier `workstations.json` n'existe actuellement.

## 3. Stratégie de gestion des identifiants

Les identifiants existants doivent être conservés pendant la migration.

| Entité | Format actuel | Type PostgreSQL |
|---|---|---|
| Users | UUID | UUID |
| Appointments | UUID | UUID |
| Quotes | UUID | UUID |
| Services | Slugs | VARCHAR(255) |
| Parts | UUID et slugs | VARCHAR(255) |

Aucun nouvel identifiant ne doit être généré pour les enregistrements existants.

Cette approche permet de préserver les références entre les différentes entités.

## 4. Vérification de l'intégrité des données

Des contrôles préalables ont été réalisés sur les fichiers JSON.

Les résultats confirment que :

- Tous les `clientId` des rendez-vous correspondent à des utilisateurs existants.
- Tous les `mechanicId` renseignés correspondent à des utilisateurs existants.
- Tous les `serviceId` des rendez-vous correspondent à des services existants.
- Tous les `appointmentId` des devis correspondent à des rendez-vous existants.
- Aucun identifiant en double n'a été détecté.
- Aucun e-mail utilisateur en double n'a été détecté.

Les contraintes de clés étrangères et d'unicité de PostgreSQL permettront ensuite de garantir ces règles au niveau de la base de données.

## 5. Gestion des champs absents

Certains champs définis dans le modèle relationnel cible ne sont pas présents dans les données JSON actuelles.

Les règles suivantes seront appliquées pendant la migration :

| Champ | Règle de migration |
|---|---|
| `users.createdAt` | Utiliser la date de migration. Cette date ne représente pas la date réelle de création du compte. |
| `users.isActive` | Valeur par défaut : `true`. |
| `parts.isActive` | Valeur par défaut : `true`. |
| `appointments.diagnosis` | Utiliser `NULL` lorsque le champ est absent. |
| `appointments.returnedAt` | Utiliser `NULL`. |
| `appointments.workstationId` | Utiliser `NULL`, car les affectations historiques ne sont pas connues. |
| `appointments.servicePrice` | Utiliser `NULL` pour les rendez-vous historiques, car leur prix initial n'est pas disponible. |

Le champ `servicePrice` devra donc être nullable dans le modèle Prisma et dans la base PostgreSQL.

Pour les nouveaux rendez-vous, le prix du service devra obligatoirement être enregistré au moment de la réservation afin de conserver un historique tarifaire fiable.

## 6. Initialisation des postes de réparation

Trois postes de réparation devront être créés lors de l'initialisation de la base de données.

Aucune affectation historique ne devra être inventée pour les rendez-vous existants.

Le champ `workstationId` restera donc à `NULL` pour ces rendez-vous.

Les nouveaux rendez-vous utiliseront le mécanisme d'affectation des postes défini par l'application.

## 7. Ordre de migration

L'importation des données devra respecter l'ordre suivant afin de garantir l'intégrité des clés étrangères :

1. **Users** : création des utilisateurs.
2. **Services** : importation du catalogue des prestations.
3. **Parts** : importation du stock de pièces.
4. **Workstations** : initialisation des trois postes de réparation.
5. **Appointments** : importation des rendez-vous et de leurs relations.
6. **Quotes** : importation des devis associés aux rendez-vous.

Cet ordre garantit que les enregistrements référencés existent avant l'importation des données qui en dépendent.

## 8. Principes de migration

La migration devra respecter les principes suivants :

- Préserver les identifiants existants.
- Conserver les données métier.
- Respecter les relations entre les entités.
- Ne pas inventer d'informations historiques.
- Appliquer uniquement les valeurs par défaut documentées.
- Éviter la création de doublons.
- Vérifier l'intégrité des données après importation.
- Pouvoir contrôler le résultat de la migration.

## 9. Vérifications après migration

Après l'importation, plusieurs contrôles devront être réalisés :

- Comparer le nombre d'enregistrements avec les fichiers JSON sources.
- Vérifier la conservation des identifiants.
- Vérifier les relations entre les différentes tables.
- Contrôler les contraintes d'unicité et les clés étrangères.
- Vérifier l'application des valeurs par défaut.
- Vérifier la bonne conservation des données historiques.
- Tester les fonctionnalités existantes de l'application.

La migration sera considérée comme réussie uniquement lorsque l'ensemble de ces vérifications aura été effectué.

## 10. Conclusion

Cette stratégie définit une migration contrôlée du stockage JSON vers une base de données relationnelle PostgreSQL.

L'objectif est de préserver les données existantes de Rustine tout en mettant en place une infrastructure de persistance plus fiable, structurée et adaptée à l'évolution de l'application.

