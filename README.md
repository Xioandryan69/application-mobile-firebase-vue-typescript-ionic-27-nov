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

---

Passons à l'étape suivante : **configurer Firebase gratuitement** et le brancher sur ton application mobile Ionic + Vue 3 + TypeScript (en respectant `verbatimModuleSyntax` avec `import type`).

---

## 1. Créer ton projet Firebase gratuitement (Plan Spark)

Le plan **Spark** de Firebase est **100 % gratuit** et ne nécessite pas de carte bancaire. Pour notre architecture (authentification e-mail/mot de passe côté mobile + données métier dans PostgreSQL côté backend), il couvre largement le besoin gratuit jusqu'à **50 000 utilisateurs actifs mensuels (MAU)**. *(À noter : l'authentification par SMS n'est pas disponible sur le plan gratuit Spark).*

### Étapes dans la console Firebase

1. Va sur [console.firebase.google.com](https://console.firebase.google.com/) et clique sur **Ajouter un projet**.
2. Nomme-le par exemple `app-taches-ionic-27-nov` (garde le plan **Spark** sans frais).
3. Dans le menu de gauche, ouvre **Authentication** → **Commencer**, puis active **Adresse e-mail / Mot de passe** (et clique sur **Enregistrer**).
4. Retourne sur l'**Accueil du projet** (`Paramètres du projet` → onglet **Général** → section *Vos applications*) :

* Ajoute une application **Web** (pratique pour développer et tester rapidement dans le navigateur avec Ionic, avant/pendant Capacitor).
* Copie l'objet `firebaseConfig` affiché.
* *(Optionnel dès maintenant pour Android)* Ajoute aussi une application **Android** avec le nom de package de ton projet Capacitor (ex. `io.ionic.starter` ou ton identifiant) et télécharge `google-services.json` pour `mobile/android/app/`.

---

## 2. Configurer Firebase côté mobile (`mobile/`)

Dans le dossier `mobile/`, installe le SDK Firebase :

```bash
cd ~/Documents/GitHub/application-mobile-firebase-vue-typescript-ionic-27-nov/mobile
npm install firebase
```

### Variables d'environnement (`mobile/.env`)

Crée un fichier `mobile/.env` (et vérifie qu'il est ignoré par Git) :

```env
VITE_FIREBASE_API_KEY=ta_cle_api
VITE_FIREBASE_AUTH_DOMAIN=ton-projet.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=ton-projet
VITE_FIREBASE_STORAGE_BUCKET=ton-projet.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=ton_sender_id
VITE_FIREBASE_APP_ID=ton_app_id
```

### Initialisation et service d'authentification

Crée `mobile/src/services/firebase/config.ts` :

```ts
import { initializeApp } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import type { Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

export const firebaseApp: FirebaseApp = initializeApp(firebaseConfig);
export const auth: Auth = getAuth(firebaseApp);
```

Crée ensuite `mobile/src/services/firebase/auth.service.ts` pour gérer inscription, connexion, déconnexion et récupération du **jeton ID** (celui que ton backend Node.js/Express vérifiera avant d'écrire dans PostgreSQL) :

```ts
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import type { User, UserCredential, NextOrObserver } from 'firebase/auth';
import { auth } from './config';

export function registerWithEmail(email: string, password: string): Promise<UserCredential> {
  return createUserWithEmailAndPassword(auth, email, password);
}

export function loginWithEmail(email: string, password: string): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

export function logoutUser(): Promise<void> {
  return signOut(auth);
}

export function observeAuthState(callback: NextOrObserver<User | null>) {
  return onAuthStateChanged(auth, callback);
}

export async function getCurrentIdToken(forceRefresh = false): Promise<string | null> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    return null;
  }
  return currentUser.getIdToken(forceRefresh);
}
```

---

## 3. Prochaine étape recommandée

Une fois que `auth.service.ts` compile proprement avec `npm run build` dans `mobile/`, les deux prochaines briques naturelles de ton architecture sont :

1. **Écran de connexion / inscription** dans `mobile/src/views/` relié à `auth.service.ts`.
2. **Base PostgreSQL + API Express** (`database/init.sql`, `docker-compose.yml` et `backend/`) avec un middleware qui vérifie le jeton Firebase (`Authorization: Bearer <idToken>`) avant d'enregistrer les tâches dans PostgreSQL.

Veux-tu qu'on écrive maintenant la page de connexion/inscription Ionic + Vue 3, ou qu'on prépare la base PostgreSQL + le backend Express ?

---

Pour déployer ton build web Ionic/Vite sur **Firebase Hosting** (`app-taches-ionic-27-nov.web.app`) gratuitement sur le plan Spark, tu dois pointer Firebase vers le dossier de sortie de ton build (`dist`, et non `public`) et activer la réécriture SPA pour Vue Router.

---

## 1. Installer Firebase CLI et se connecter

Dans un terminal, installe `firebase-tools` (si ce n'est pas déjà fait) et connecte ton compte Google :

```bash
npm install -g firebase-tools
firebase login

```

*Vérification :* La commande affiche ton adresse e-mail Google connectée et confirme la réussite de l'authentification.

---

## 2. Initialiser Firebase Hosting depuis `mobile/`

Place-toi dans ton dossier `mobile/` (où se trouvent `package.json` et `vite.config.*`) et lance l'initialisation :

```bash
cd ~/Documents/GitHub/application-mobile-firebase-vue-typescript-ionic-27-nov/mobile
firebase init hosting

```

Pendant l'assistant interactif, réponds ainsi :

* **Select a default Firebase project :** Choisis `app-taches-ionic-27-nov`.
* **What do you want to use as your public directory?** Saisis `dist` (dossier généré par Vite/Ionic lors du build, au lieu de `public`).
* **Configure as a single-page app (rewrite all urls to /index.html)?** Réponds **Yes** (indispensable pour que les routes Ionic/Vue fonctionnent au rechargement de page).
* **Set up automatic builds and deploys with GitHub?** Réponds **No** pour l'instant (tu pourras l'ajouter plus tard si besoin).
* **File dist/index.html already exists. Overwrite?** Réponds **No**.

*Vérification :* Un fichier `firebase.json` est créé dans `mobile/` avec `"public": "dist"` et une règle de réécriture vers `/index.html`.

---

## 3. Compiler l'application et déployer

À chaque mise à jour de l'interface web, compile d'abord le dossier `dist/` puis déploie :

```bash
npm run build
firebase deploy --only hosting

```

*Vérification :* La commande affiche une URL de déploiement et l'adresse finale `[https://app-taches-ionic-27-nov.web.app](https://app-taches-ionic-27-nov.web.app)`, qui charge ta page Ionic + Vue 3 dans le navigateur.

---

## 4. Note pour ton architecture Android + PostgreSQL

Firebase Hosting ne sert que la version **Web** statique (`dist/`). Pour l'application **Android** via **Capacitor** et les données métier dans **PostgreSQL** via **Node.js/Express**, tu continueras d'utiliser `npx cap sync android` / Android Studio et ton backend API.

---

Maintenant que ton projet Firebase est configuré (avec Authentification activée et Hosting prêt), l'étape suivante consiste à **créer l'interface de connexion et d'inscription** dans ton application Ionic + Vue 3 + TypeScript, puis à protéger la route `/home` pour que seuls les utilisateurs connectés y accèdent.

Voici la mise en place complète en 3 fichiers dans `mobile/src/`.

---

### 1. Créer la page d'authentification (`mobile/src/views/LoginPage.vue`)

Cette page permet de basculer entre **Connexion** et **Inscription**, appelle `loginWithEmail` ou `registerWithEmail` depuis ton service Firebase, et redirige vers `/home` en cas de succès.

```vue
<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ isRegisterMode ? 'Inscription' : 'Connexion' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-segment v-model="mode" class="ion-margin-bottom">
        <ion-segment-button value="login">
          <ion-label>Connexion</ion-label>
        </ion-segment-button>
        <ion-segment-button value="register">
          <ion-label>Inscription</ion-label>
        </ion-segment-button>
      </ion-segment>

      <ion-list>
        <ion-item>
          <ion-input
            v-model="email"
            type="email"
            label="Adresse e-mail"
            label-placement="floating"
            placeholder="exemple@domaine.com"
            required
          />
        </ion-item>

        <ion-item>
          <ion-input
            v-model="password"
            type="password"
            label="Mot de passe"
            label-placement="floating"
            placeholder="Minimum 6 caractères"
            required
          />
        </ion-item>
      </ion-list>

      <ion-text color="danger" v-if="errorMessage">
        <p class="ion-padding-start">{{ errorMessage }}</p>
      </ion-text>

      <ion-button
        expand="block"
        class="ion-margin-top"
        :disabled="loading"
        @click="handleSubmit"
      >
        <ion-spinner v-if="loading" name="crescent" />
        <span v-else>{{ isRegisterMode ? 'Créer mon compte' : 'Se connecter' }}</span>
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonList,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonSpinner,
} from '@ionic/vue';
import { loginWithEmail, registerWithEmail } from '../services/firebase/auth.service';

const router = useRouter();
const mode = ref<'login' | 'register'>('login');
const email = ref('');
const password = ref('');
const errorMessage = ref('');
const loading = ref(false);

const isRegisterMode = computed(() => mode.value === 'register');

function formatFirebaseError(code?: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Adresse e-mail invalide.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/email-already-in-use':
      return 'Cette adresse e-mail est déjà utilisée.';
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.';
    default:
      return 'Une erreur est survenue. Vérifie ta connexion et ta config Firebase.';
  }
}

async function handleSubmit() {
  errorMessage.value = '';
  if (!email.value || !password.value) {
    errorMessage.value = 'Veuillez remplir tous les champs.';
    return;
  }

  loading.value = true;
  try {
    if (isRegisterMode.value) {
      await registerWithEmail(email.value.trim(), password.value);
    } else {
      await loginWithEmail(email.value.trim(), password.value);
    }
    await router.replace('/home');
  } catch (err: any) {
    errorMessage.value = formatFirebaseError(err?.code);
  } finally {
    loading.value = false;
  }
}
</script>

```

---

### 2. Mettre à jour le routeur avec protection de route (`mobile/src/router/index.ts`)

On ajoute la route `/login` et un garde de navigation (`beforeEach`) qui attend l'état initial de Firebase Auth avant d'autoriser l'accès à `/home` (en conservant `import type` pour TypeScript).

```ts
import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import type { User } from 'firebase/auth';
import HomePage from '../views/HomePage.vue';
import LoginPage from '../views/LoginPage.vue';
import { observeAuthState } from '../services/firebase/auth.service';

function getCurrentUser(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsubscribe = observeAuthState((user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
    meta: { guestOnly: true },
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to) => {
  const user = await getCurrentUser();

  if (to.meta.requiresAuth && !user) {
    return '/login';
  }
  if (to.meta.guestOnly && user) {
    return '/home';
  }
  return true;
});

export default router;

```

---

### 3. Ajouter l'affichage du profil et la déconnexion dans `mobile/src/views/HomePage.vue`

On affiche l'e-mail de l'utilisateur connecté, un bouton de déconnexion et un bouton de test pour vérifier la récupération du **jeton ID Firebase** (indispensable pour la prochaine étape avec le backend Node.js/Express).

```vue
<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Mes Tâches</ion-title>
        <ion-buttons slot="end">
          <ion-button color="danger" @click="handleLogout">Déconnexion</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <p>Connecté en tant que : <strong>{{ userEmail }}</strong></p>

      <ion-button expand="block" fill="outline" @click="testToken">
        Tester le jeton ID Firebase (pour le backend)
      </ion-button>

      <ion-text color="success" v-if="tokenPreview">
        <p class="ion-margin-top">Jeton récupéré : {{ tokenPreview }}</p>
      </ion-text>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonText,
} from '@ionic/vue';
import { auth } from '../services/firebase/config';
import { logoutUser, getCurrentIdToken } from '../services/firebase/auth.service';

const router = useRouter();
const userEmail = ref('');
const tokenPreview = ref('');

onMounted(() => {
  userEmail.value = auth.currentUser?.email ?? 'Utilisateur inconnu';
});

async function testToken() {
  const token = await getCurrentIdToken();
  if (token) {
    tokenPreview.value = `${token.slice(0, 28)}...`;
  }
}

async function handleLogout() {
  await logoutUser();
  await router.replace('/login');
}
</script>

```

---

### Vérification

1. Lance `npm run dev` (ou `ionic serve`) dans `mobile/`.
2. Tu dois être redirigé automatiquement vers `/login`.
3. Crée un compte test : tu es redirigé vers `/home`, ton e-mail s'affiche, et le bouton **Tester le jeton ID Firebase** affiche le début d'un JWT (`eyJ...`).

Une fois que l'authentification fonctionne côté mobile, la prochaine étape consiste à monter **PostgreSQL (via Docker)** et le **backend Node.js + Express + TypeScript** capable de vérifier ce jeton Firebase et d'enregistrer les tâches. Veux-tu qu'on passe au backend et à la base de données maintenant ?

---

D'après ton `source.txt`, le problème vient de **plusieurs fichiers manquants ou mal configurés dans `mobile/**` : `LoginPage.vue` et `HomePage.vue` n'apparaissent pas dans l'export, `main.ts` importe `./style.css` (qui contient des styles centrés et `overflow` non adapté à Ionic) au lieu des CSS d'Ionic, et `firebase.json` pointe vers `"public": "N"` au lieu de `"dist"`.

---

## 1. Créer `mobile/src/views/LoginPage.vue` et `mobile/src/views/HomePage.vue`

Dans l'export actuel, seuls `App.vue`, `HelloWorld.vue`, `main.ts`, `router/index.ts`, `auth.service.ts` et `config.ts` sont présents dans `mobile/src/`. Crée d'abord ces deux vues :

### `mobile/src/views/LoginPage.vue`

```vue
<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ isRegisterMode ? 'Inscription' : 'Connexion' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-segment v-model="mode" class="ion-margin-bottom">
        <ion-segment-button value="login">
          <ion-label>Connexion</ion-label>
        </ion-segment-button>
        <ion-segment-button value="register">
          <ion-label>Inscription</ion-label>
        </ion-segment-button>
      </ion-segment>

      <ion-list>
        <ion-item>
          <ion-input
            v-model="email"
            type="email"
            label="Adresse e-mail"
            label-placement="floating"
            placeholder="exemple@domaine.com"
            required
          />
        </ion-item>

        <ion-item>
          <ion-input
            v-model="password"
            type="password"
            label="Mot de passe"
            label-placement="floating"
            placeholder="Minimum 6 caractères"
            required
          />
        </ion-item>
      </ion-list>

      <ion-text color="danger" v-if="errorMessage">
        <p class="ion-padding-start">{{ errorMessage }}</p>
      </ion-text>

      <ion-button
        expand="block"
        class="ion-margin-top"
        :disabled="loading"
        @click="handleSubmit"
      >
        <ion-spinner v-if="loading" name="crescent" />
        <span v-else>{{ isRegisterMode ? 'Créer mon compte' : 'Se connecter' }}</span>
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonList,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonSpinner,
} from '@ionic/vue';
import { loginWithEmail, registerWithEmail } from '../services/firebase/auth.service';

const router = useRouter();
const mode = ref<'login' | 'register'>('login');
const email = ref('');
const password = ref('');
const errorMessage = ref('');
const loading = ref(false);

const isRegisterMode = computed(() => mode.value === 'register');

function formatFirebaseError(code?: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Adresse e-mail invalide.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/email-already-in-use':
      return 'Cette adresse e-mail est déjà utilisée.';
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.';
    default:
      return 'Une erreur est survenue. Vérifie ta connexion et ta config Firebase.';
  }
}

async function handleSubmit() {
  errorMessage.value = '';
  if (!email.value || !password.value) {
    errorMessage.value = 'Veuillez remplir tous les champs.';
    return;
  }

  loading.value = true;
  try {
    if (isRegisterMode.value) {
      await registerWithEmail(email.value.trim(), password.value);
    } else {
      await loginWithEmail(email.value.trim(), password.value);
    }
    await router.replace('/home');
  } catch (err: any) {
    errorMessage.value = formatFirebaseError(err?.code);
  } finally {
    loading.value = false;
  }
}
</script>

```

### `mobile/src/views/HomePage.vue`

```vue
<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Mes Tâches</ion-title>
        <ion-buttons slot="end">
          <ion-button color="danger" @click="handleLogout">Déconnexion</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <p>Connecté en tant que : <strong>{{ userEmail }}</strong></p>

      <ion-button expand="block" fill="outline" @click="testToken">
        Tester le jeton ID Firebase (pour le backend)
      </ion-button>

      <ion-text color="success" v-if="tokenPreview">
        <p class="ion-margin-top">Jeton récupéré : {{ tokenPreview }}</p>
      </ion-text>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonText,
} from '@ionic/vue';
import { auth } from '../services/firebase/config';
import { logoutUser, getCurrentIdToken } from '../services/firebase/auth.service';

const router = useRouter();
const userEmail = ref('');
const tokenPreview = ref('');

onMounted(() => {
  userEmail.value = auth.currentUser?.email ?? 'Utilisateur inconnu';
});

async function testToken() {
  const token = await getCurrentIdToken();
  if (token) {
    tokenPreview.value = `${token.slice(0, 28)}...`;
  }
}

async function handleLogout() {
  await logoutUser();
  await router.replace('/login');
}
</script>

```

---

## 2. Charger les styles CSS d'Ionic dans `mobile/src/main.ts`

Actuellement, `mobile/src/main.ts` importe `./style.css` mais ne charge pas les feuilles de style de `@ionic/vue`. Mets à jour `mobile/src/main.ts` ainsi :

```ts
import { createApp } from 'vue';
import { IonicVue } from '@ionic/vue';
import App from './App.vue';
import router from './router';

import '@ionic/vue/css/core.css';
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';

const app = createApp(App)
  .use(IonicVue)
  .use(router);

router.isReady().then(() => {
  app.mount('#app');
});

```

---

## 3. Corriger `mobile/firebase.json` et vérifier `mobile/.env`

Dans `source.txt`, `mobile/firebase.json` contient `"public": "N"` et un dossier `mobile/N/` a été créé par erreur lors d'une saisie pendant `firebase init`. Remplace `mobile/firebase.json` par :

```json
{
  "hosting": {
    "public": "dist",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ]
  }
}
```

Vérifie également que `mobile/.env` existe bien dans `mobile/` avec tes clés `VITE_FIREBASE_*` (et ajoute `.env` dans `.gitignore` pour ne pas exposer tes clés dans le dépôt).

---

## 4. Tester et vérifier

1. Dans `mobile/`, lance `npm run dev` et ouvre `http://localhost:5173/login`.
2. Vérifie que le formulaire **Connexion / Inscription** s'affiche (avec le sélecteur d'onglets, les champs e-mail et mot de passe, et le bouton principal).
3. Teste une inscription ou connexion : tu dois être redirigé vers `http://localhost:5173/home` et voir ton adresse e-mail.

Une fois la connexion vérifiée sur `http://localhost:5173`, veux-tu qu'on passe à la mise en place de **PostgreSQL (`database/init.sql` + `docker-compose.yml`)** et du **backend Node.js + Express + TypeScript** ?

---


En se basant sur l'état actuel du projet (`application-mobile-firebase-vue-typescript-ionic-27-nov`), voici ce qui est déjà en place et les **prochaines étapes recommandées** pour faire avancer l'application :

### État actuel du projet

* **Base de données (`database/init.sql` & `docker-compose.yml`) :** PostgreSQL 16 configuré sur le port `5433` avec les tables `users`, `categories`, `tasks` et `task_history`.
* **Backend (`backend/src/`) :** Express 5 + TypeScript avec vérification du jeton Firebase (`verifyFirebaseToken`), route `/health`, et routes `/api/tasks` (`GET` et `POST`) avec journalisation dans `task_history`.
* **Mobile (`mobile/`) :** Projet Ionic Vue 9 + Vue 3 + Capacitor 8 + Firebase (`package.json` et `firebase.json` présents, mais les fichiers sources `src/` ne sont pas encore visibles dans l'export).

---

### Étapes suivantes

1. **Corriger et finaliser la configuration du Backend (`backend/`)**

* **Importer `firebaseAdmin.ts` :** dans `src/server.ts`, `firebase-admin` est utilisé via `getAuth()` dans `auth.middleware.ts`, mais `./config/firebaseAdmin.js` n'est pas importé au démarrage du serveur. Il faut ajouter `import './config/firebaseAdmin.js';` (et vérifier les identifiants / service account ou `GOOGLE_APPLICATION_CREDENTIALS` si nécessaire).
* **Compléter `tsconfig.json` :** définir `"rootDir": "./src"` et `"outDir": "./dist"` (actuellement commentés) afin que `npm run build` (`tsc`) génère proprement `dist/server.js` pour `npm start`.
* **Ajouter le CRUD complet :** implémenter `PATCH /api/tasks/:id` (complétion / modification), `DELETE /api/tasks/:id` (avec trace dans `task_history`), ainsi que les routes `/api/categories` et `/api/tasks/history`.

2. **Initialiser l'authentification et la couche API côté Mobile (`mobile/src/`)**

* Configurer l'initialisation Firebase (`src/firebase/config.ts`) et la gestion de session utilisateur (`connexion` / `inscription` / `déconnexion`).
* Créer un service HTTP (`src/services/api.ts`) qui récupère automatiquement le `idToken` Firebase de l'utilisateur connecté et l'envoie dans l'en-tête `Authorization: Bearer <token>` vers `http://localhost:3000/api/...` (ou l'URL de l'émulateur/appareil via Capacitor).

3. **Construire les vues et composables Ionic Vue (`mobile/src/views/` & `composables/`)**

* Créer un composable de gestion des tâches (ex. `useTasks.ts`) pour charger, ajouter, cocher et supprimer les tâches.
* Mettre en place les écrans Ionic (`IonPage`, `IonHeader`, `IonList`, `IonModal`, `IonFab`) pour lister les tâches, filtrer par catégorie et créer/modifier une tâche.

4. **Vérifier le lancement de bout en bout**

* Démarrer PostgreSQL via `docker compose up -d`.
* Lancer le backend en développement (`npx tsx watch src/server.ts` ou après `npm run build`) et tester `/health` puis `/api/tasks` avec un token valide.
* Lancer le frontend Ionic (`npm run dev` dans `mobile/`) et vérifier la synchronisation complète avec PostgreSQL.

Souhaites-tu qu'on passe directement à la **correction du backend (`firebaseAdmin.ts`, `tsconfig.json` et routes CRUD)** ou que l'on structure d'abord **le code Ionic Vue / Firebase côté mobile** ?
