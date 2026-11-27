Parfait ! Nous allons donc développer une **véritable application mobile hybride Android avec Ionic + Vue.js + TypeScript**, en utilisant simultanément Firebase et PostgreSQL.

C'est un bon projet pour apprendre le développement mobile, backend, bases de données et services cloud.

Mais il faut bien comprendre le rôle de chaque technologie.

# 1. Architecture de notre application

* [ ] Nom du projet : **application-mobile-firebase-vue-typescript-ionic-27-nov**

Voici l'architecture :

```text
             APPLICATION ANDROID
                     |
              IONIC FRAMEWORK
                     |
                  VUE.JS 3
                     |
                TYPESCRIPT
                     |
          ┌──────────┴──────────┐
          |                     |
          v                     v
       FIREBASE              BACKEND
          |                     |
   Firebase Auth           Node.js
          |                Express.js
          |                TypeScript
          |                     |
          |                  API REST
          |                     |
          |                     v
          |                POSTGRESQL
          |                     |
          v                     v
     Authentification     Données métier
```

# 2. Pourquoi utiliser Firebase ET PostgreSQL ?

Les deux bases de données ne feront pas le même travail.

| Technologie             | Responsabilité                  |
| ----------------------- | -------------------------------- |
| Firebase Authentication | Connexion et inscription         |
| Firebase                | Gestion des comptes utilisateurs |
| PostgreSQL              | Stockage des tâches             |
| PostgreSQL              | Catégories et projets           |
| PostgreSQL              | Historique des opérations       |
| Node.js                 | Traitement des requêtes         |
| Express                 | API REST                         |

Par exemple :

Un utilisateur crée un compte avec Firebase Authentication.

Ensuite, lorsqu'il ajoute une tâche :

1. Ionic récupère les informations.
2. Firebase permet d'identifier l'utilisateur.
3. Le frontend transmet un jeton d'identification au backend.
4. Node.js vérifie ce jeton.
5. Express enregistre la tâche dans PostgreSQL.

**Important :** le frontend ne doit jamais accéder directement aux identifiants PostgreSQL.

# 3. Technologies définitives

| Couche             | Technologies            |
| ------------------ | ----------------------- |
| Mobile             | Ionic                   |
| Framework          | Vue.js 3                |
| Langage            | TypeScript              |
| Interface          | HTML5 / CSS3            |
| Backend            | Node.js                 |
| API                | Express.js              |
| Authentification   | Firebase Authentication |
| Base relationnelle | PostgreSQL              |
| Conteneur          | Docker                  |
| Android            | Capacitor               |
| Versionnement      | Git / GitLab            |

Pour Android, nous utiliserons Capacitor, qui permet de transformer notre application Ionic en application native installable.

Documentation :

- [Ionic Vue](https://ionicframework.com/docs/vue/overview?utm_source=chatgpt.com)
- [Capacitor](https://capacitorjs.com/docs?utm_source=chatgpt.com)
- [Firebase Authentication](https://firebase.google.com/docs/auth?utm_source=chatgpt.com)
- [PostgreSQL](https://www.postgresql.org/docs/?utm_source=chatgpt.com)

# 4. Structure de notre dépôt Git

Nous allons utiliser un monorepo :

```text
application-mobile-firebase-vue-typescript-ionic-27-nov/
│
├── mobile/
│   ├── src/
│   │   ├── components/
│   │   ├── views/
│   │   ├── router/
│   │   ├── services/
│   │   │   ├── firebase/
│   │   │   └── api/
│   │   ├── models/
│   │   └── theme/
│   │
│   ├── android/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middlewares/
│   │   ├── routes/
│   │   ├── services/
│   │   └── server.ts
│   │
│   └── package.json
│
├── database/
│   ├── migrations/
│   └── init.sql
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

# 5. Fonctionnalités de notre application mobile

Nous allons construire progressivement :

| Module           | Fonctionnalités                              |
| ---------------- | --------------------------------------------- |
| Authentification | Inscription, connexion, déconnexion          |
| Tableau de bord  | Statistiques des tâches                      |
| Tâches          | Ajouter, modifier, supprimer                  |
| Catégories      | Organiser les tâches                         |
| Recherche        | Rechercher des tâches                        |
| Notifications    | Rappels                                       |
| Profil           | Informations utilisateur                      |
| Synchronisation  | Récupération des données depuis PostgreSQL |

Nous commencerons par une application simple, puis nous ajouterons les fonctionnalités avancées.

---

# 6. Première étape : préparer ton projet

Tu as déjà Node.js 22.23.3 et npm 10.9.9. C'est bon.

Je te propose de créer un nouveau dépôt propre, sans mélanger avec tes autres projets.

Exécute :

```bash
mkdir -p ~/Documents/GitHub/application-mobile-firebase-vue-typescript-ionic-27-nov

cd ~/Documents/GitHub/application-mobile-firebase-vue-typescript-ionic-27-nov

git init

mkdir mobile backend database
```




TypeScript ne trouve pas le module `./router` parce que le fichier `src/router/index.ts` n'a pas encore été créé (ou ne se trouve pas au bon endroit).

### 1. Créer `src/router/index.ts`

Crée le fichier `src/router/index.ts` dans `mobile/src/router/index.ts` avec `@ionic/vue-router` :

```ts
import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;

```

### 2. Créer une vue `src/views/HomePage.vue` minimale

Pour que l'import `HomePage` soit valide, crée `src/views/HomePage.vue` :

```vue
<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Accueil</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p>Application mobile Ionic + Vue 3 + TypeScript</p>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/vue';
</script>
```

### 3. Points de contrôle rapides

* **Chemin exact :** Depuis `src/main.ts`, `./router` correspond à `src/router/index.ts` (ou `src/router/index.tsx`).
* **Extension des fichiers `.vue` :** Le modèle `vue-ts` inclut normalement `src/vite-env.d.ts` avec `/// <reference types="vite/client" />`. Si TypeScript signale aussi des imports `.vue`, vérifie que ce fichier existe bien dans `src/`.
* 

L'erreur `TS1484` indique que `verbatimModuleSyntax` est activé dans `tsconfig.json` : tout symbole qui n'existe qu'au niveau des types (comme `RouteRecordRaw`) doit être importé avec `import type` (ou en ajoutant `type` devant l'identifiant).

### Correction dans `src/router/index.ts`

```ts
import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import HomePage from '../views/HomePage.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
```

### Pourquoi `verbatimModuleSyntax` exige cela

Avec `verbatimModuleSyntax: true`, TypeScript n'efface pas automatiquement les imports de types non marqués `type` : il laisse l'import tel quel dans le JavaScript généré, ce qui provoquerait une erreur à l'exécution si un type n'existe pas au runtime. `import type` indique explicitement à TypeScript de supprimer cet import lors de la compilation.
