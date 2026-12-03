# 02 — Login avec Firebase Authentication

## Ce qu'on a fait

- Projet Firebase `app-librairie` (plan Spark, gratuit) :
  - Firestore édition **Standard**, base `(default)`, région `europe-west1`, mode production ;
  - Authentication : fournisseur **E-mail/Mot de passe** activé ;
  - une appli **Web** enregistrée. On choisit Web même pour un APK, car le code Firebase tourne en JavaScript dans la WebView Capacitor.
- `npm install firebase` (le SDK JavaScript).
- Fichiers créés ou modifiés :

| Fichier | Rôle |
|---|---|
| `.env` | Les clés Firebase (ignoré par Git) |
| `.env.example` | Le modèle vide, committé pour l'équipe |
| `src/vite-env.d.ts` | Le typage des variables `VITE_*` |
| `src/firebase.ts` | L'initialisation de Firebase (`app`, `auth`) |
| `src/services/auth.service.ts` | `login`, `register`, `logout`, et la traduction des erreurs |
| `src/composables/useAuth.ts` | L'utilisateur connecté, partagé dans toute l'appli |
| `src/router/index.ts` | Les routes et la garde de navigation |
| `src/views/LoginPage.vue` | Le formulaire Connexion / Inscription |
| `src/views/LivresPage.vue` | La page protégée (provisoire) |
| supprimés | `HomePage.vue` et les deux tests du modèle |

## Architecture

```
LoginPage.vue ──appelle──► auth.service.ts ──utilise──► firebase.ts ──► serveurs Firebase
     │                                                       │
     │ router.replace('/livres')                             │ onAuthStateChanged
     ▼                                                       ▼
router/index.ts ◄────── lit l'utilisateur ──────── useAuth.ts (état partagé)
```

Chaque fichier a un seul rôle (séparation des responsabilités). Les pages ne parlent jamais directement à Firebase.

## `.env` et le préfixe `VITE_`

Vite n'expose au code que les variables qui commencent par `VITE_`, ce qui évite de faire fuir un vrai secret par accident. Les clés web Firebase ne sont pas secrètes (elles sont dans l'APK). Ce qui protège les données, ce sont les **règles Firestore**.

## `src/firebase.ts`

- `initializeApp(firebaseConfig)` : la connexion au projet, appelée une seule fois.
- `initializeAuth(app, { persistence: indexedDBLocalPersistence })` : la session est gardée dans **IndexedDB**, donc l'utilisateur reste connecté après avoir fermé l'appli. On n'utilise pas `getAuth()`, car il charge du code de popup qui pose problème dans la WebView Capacitor.

## `src/services/auth.service.ts`

| Fonction | Appelle (Firebase) | Effet |
|---|---|---|
| `login(email, password)` | `signInWithEmailAndPassword` | Vérifie les identifiants, Firebase renvoie un jeton |
| `register(email, password)` | `createUserWithEmailAndPassword` | Crée le compte **et connecte** l'utilisateur |
| `logout()` | `signOut` | Supprime la session locale |
| `getAuthErrorMessage(error)` | — | Traduit les codes d'erreur (`auth/invalid-credential`…) en français |

- `async` / `await` : on attend la réponse du réseau. Une erreur Firebase devient une exception, attrapée par `try/catch` dans la page.
- Le mot de passe n'est jamais stocké chez nous : Firebase le gère.
- `auth/invalid-credential` ne distingue pas « mauvais mot de passe » et « compte inexistant ». C'est une mesure de sécurité : elle empêche de deviner quels emails sont inscrits.

## `src/composables/useAuth.ts`

- `user` est une `ref` (variable réactive) déclarée **hors** de la fonction : une seule instance pour toute l'appli.
- `onAuthStateChanged` est un écouteur appelé à chaque connexion ou déconnexion, **et une fois au démarrage** après lecture de la session sauvegardée.
- `authReady` est une promesse résolue à ce premier appel. Elle évite de renvoyer vers le login un utilisateur déjà connecté pendant que Firebase vérifie encore la session.

## `src/router/index.ts`

| URL | Page | Protégée |
|---|---|---|
| `/` | redirige vers `/livres` | — |
| `/login` | `LoginPage.vue` | non |
| `/livres` | `LivresPage.vue` | oui (`meta: { requiresAuth: true }`) |

La garde `router.beforeEach` s'exécute avant chaque navigation :
1. `await authReady` ;
2. page protégée et pas d'utilisateur → `/login` ;
3. `/login` alors que l'utilisateur est connecté → `/livres` ;
4. sinon, la navigation continue.

Elle protège l'**interface**, pas les **données**.

## `src/views/LoginPage.vue`

- `v-model` est une liaison dans les deux sens entre un champ et une variable (`mode`, `email`, `password`).
- `@submit.prevent="handleSubmit"` : `.prevent` empêche le rechargement de la page.
- `:disabled="loading"` empêche le double-clic. Le `:` signifie que la valeur est une expression JavaScript.
- `handleSubmit()` : il efface l'erreur, appelle `login` ou `register`, puis `router.replace('/livres')`. On utilise `replace` et pas `push` pour que le bouton retour ne ramène pas au login. Le `catch` affiche l'erreur et le `finally` coupe le spinner.

## `src/views/LivresPage.vue`

Elle affiche `user?.email` (le `?.` évite une erreur si `user` vaut `null`) et un bouton de déconnexion (`logout()` puis `/login`).

## Tester

1. `npm run dev`, puis une inscription : on arrive sur « Mes livres ».
2. Console Firebase → Authentication → Users : le compte apparaît.
3. On recharge la page : on reste connecté.
4. On se déconnecte, puis on tente un mauvais mot de passe : le message apparaît en français.
