# Architecture cible — Rustine

## 1. Objectif

Définir l'architecture cible de l'API Rustine après la migration du stockage JSON vers PostgreSQL avec Prisma.

L'objectif est de séparer les responsabilités, de limiter le couplage avec les technologies de persistance et de faciliter la maintenance et les évolutions futures.

Cette architecture s'inspire de la Clean Architecture et de l'architecture hexagonale, sans chercher à appliquer systématiquement tous leurs concepts.

## 2. Organisation des dossiers

```text
api/src/
├── domain/
│   ├── appointment.ts
│   ├── user.ts
│   ├── quote.ts
│   ├── service.ts
│   └── part.ts
│
├── application/
│   ├── ports/
│   │   ├── appointment.repository.ts
│   │   ├── user.repository.ts
│   │   ├── quote.repository.ts
│   │   ├── service.repository.ts
│   │   ├── part.repository.ts
│   │   └── transaction.manager.ts
│   │
│   └── services/
│       ├── appointment.service.ts
│       ├── user.service.ts
│       ├── quote.service.ts
│       ├── service.service.ts
│       └── part.service.ts
│
├── infrastructure/
│   └── persistence/
│       └── prisma/
│           ├── prisma-client.ts
│           ├── repositories/
│           │   ├── prisma-appointment.repository.ts
│           │   ├── prisma-user.repository.ts
│           │   ├── prisma-quote.repository.ts
│           │   ├── prisma-service.repository.ts
│           │   └── prisma-part.repository.ts
│           ├── mappers/
│           │   ├── appointment.mapper.ts
│           │   ├── user.mapper.ts
│           │   └── quote.mapper.ts
│           └── prisma-transaction.manager.ts
│
├── presentation/
│   ├── controllers/
│   ├── routes/
│   ├── schemas/
│   └── middlewares/
│
└── server.ts
```

Cette organisation constitue une cible indicative. Les dossiers et fichiers seront créés progressivement en fonction des besoins réels.

## 3. Responsabilités

### Domain

Contient les entités métier et les règles fondamentales du domaine.

Le domaine ne dépend d'aucune technologie de persistance ou de présentation.

### Application

Contient les services applicatifs et les cas d'utilisation.

Cette couche orchestre les opérations métier et définit les interfaces (ports) dont elle a besoin pour communiquer avec les systèmes externes.

Elle ne dépend pas directement de Prisma ou de Fastify.

### Infrastructure

Contient les implémentations techniques des ports définis par l'application.

Elle prend notamment en charge :

- La connexion à PostgreSQL via Prisma.
- Les implémentations concrètes des repositories.
- Les conversions entre les objets Prisma et les objets du domaine.
- L'implémentation du mécanisme transactionnel.

### Presentation

Gère l'exposition de l'API HTTP :

- Routes Fastify.
- Controllers.
- Validation des entrées avec Zod.
- Middlewares et gestion des requêtes HTTP.

Cette couche transmet les demandes aux services applicatifs et transforme leurs résultats en réponses HTTP.

## 4. Gestion des dépendances

Les dépendances suivent une direction contrôlée :

- Presentation dépend d'Application.
- Application dépend de Domain.
- Infrastructure implémente les interfaces définies par Application.
- Domain ne dépend pas des couches externes.

Les services applicatifs dépendent d'interfaces et non des implémentations concrètes des repositories.

Cela permet de remplacer Prisma par une autre technologie de persistance sans modifier les règles métier ni les services applicatifs, sous réserve de conserver les contrats attendus.

## 5. Composition Root

Le fichier `server.ts` constitue le Composition Root.

Il est responsable de :

- L'initialisation du client Prisma.
- L'instanciation des repositories.
- L'injection des repositories dans les services.
- L'instanciation des controllers.
- L'enregistrement des routes et de leurs dépendances.

Les services et controllers ne créent pas eux-mêmes leurs dépendances.

Cette centralisation facilite la configuration et le remplacement des implémentations.

## 6. Gestion des transactions

Les transactions permettent de garantir l'atomicité de plusieurs opérations de persistance.

Exemple : l'acceptation d'un devis peut nécessiter la modification du statut du devis et celui du rendez-vous associé.

Ces modifications doivent être réalisées dans une même transaction afin d'éviter un état incohérent.

Le service applicatif définit les opérations qui doivent être atomiques. Le mécanisme transactionnel est fourni par l'infrastructure et implémenté avec Prisma.

Les repositories concernés doivent participer à la même transaction.

## 7. Mappers

Les mappers assurent la conversion entre les enregistrements issus de Prisma et les objets utilisés par le domaine.

Ils évitent de propager les types générés par Prisma dans les couches Application et Domain.

## 8. Principes d'architecture

Les principes retenus sont :

- Séparation des responsabilités.
- Injection de dépendances.
- Dépendance envers des abstractions lorsque cela apporte une réelle valeur.
- Isolation de la technologie de persistance.
- Encapsulation des règles métier.
- Gestion cohérente des transactions.
- Limitation des abstractions inutiles.

## 9. Stratégie d'évolution

La migration vers cette architecture sera progressive.

La priorité reste la migration PostgreSQL / Prisma, la conservation des fonctionnalités existantes, les tests et la stabilisation de l'application.

Aucune abstraction ou fonctionnalité supplémentaire ne sera ajoutée sans besoin identifié.

## 10. Conclusion

Cette architecture vise à rendre Rustine plus maintenable et à limiter le couplage entre les règles métier et les choix techniques.

Elle fournit une structure évolutive sans imposer une complexité excessive à un projet de taille limitée.