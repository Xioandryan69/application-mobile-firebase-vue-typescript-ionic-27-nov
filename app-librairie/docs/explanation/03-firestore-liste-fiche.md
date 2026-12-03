# 03 — Firestore : liste et fiche des livres

## Ce qu'on a fait

- Catalogue **partagé** : tout membre connecté voit tous les livres. Option **B** pour les droits : tout membre connecté peut aussi ajouter, modifier et supprimer (à affiner plus tard).
- Fichiers créés ou modifiés :

| Fichier | Rôle |
|---|---|
| `src/firebase.ts` | Ajout de `db = getFirestore(app)` |
| `src/types/livre.ts` | L'interface `Livre` (le modèle de données) |
| `src/services/livres.service.ts` | Lecture en temps réel, suppression, traduction des erreurs |
| `src/utils/format.ts` | Affichage du prix (`25 000 Ar`) et des dates (`3 décembre 2026`) |
| `src/components/BookCover.vue` | La couverture : l'image, ou une toile de couleur avec le titre |
| `src/views/LivresPage.vue` | Le catalogue : liste, recherche, états |
| `src/views/LivrePage.vue` | La fiche d'un livre, et la suppression |
| `src/router/index.ts` | Nouvelle route `/livres/:id` |
| `firestore.rules` | Les règles de sécurité, à publier dans la console |
| `src/styles/` | Le CSS de chaque page, sorti des `.vue` (`<style scoped src="…">`) |

## Firestore en bref

- Une **collection** (`livres`) contient des **documents**. Chaque document a un **id** et des **champs**.
- Il n'y a **pas de schéma imposé** : deux documents peuvent avoir des champs différents.
- **Pas de serveur à nous** : l'appli parle directement à Firestore. La sécurité repose entièrement sur les **règles**.
- Types dans la console : `string`, `int64` (entier : année, pages, prix en ariary), `double` (nombre à virgule). Côté JavaScript, `int64` et `double` deviennent tous les deux `number`.

## Le modèle (`src/types/livre.ts`)

`titre`, `auteur`, `genre`, `editeur`, `annee`, `pages`, `isbn`, `prix`, `resume`, `couverture` (base64, étape 4), `createdBy` (UID), `createdByEmail`, `createdAt`.

- `null` signifie « non renseigné », ce qui est différent de `0`.
- `createdAt` est une `Date` JavaScript, convertie depuis le `Timestamp` Firestore.

## Le service (`src/services/livres.service.ts`)

| Fonction | Firestore | Rôle |
|---|---|---|
| `toLivre(snapshot)` | — | Convertit un document brut en `Livre` sûr : chaque champ est vérifié (`texte()`, `nombre()`), avec une valeur par défaut s'il est absent ou du mauvais type |
| `subscribeLivres(onChange, onError)` | `onSnapshot(collection)` | Écoute **en temps réel** tout le catalogue, trié par titre |
| `subscribeLivre(id, onChange, onError)` | `onSnapshot(doc)` | Écoute un seul livre ; `null` s'il n'existe pas ou plus (`snapshot.exists()`) |
| `deleteLivre(id)` | `deleteDoc` | Supprime un livre |
| `getFirestoreErrorMessage(error)` | — | Traduit `permission-denied` et `unavailable` |

**`getDocs` ou `onSnapshot` ?** `getDocs` lit une seule fois. `onSnapshot` lit, puis rappelle la fonction à **chaque changement**, même fait par un autre utilisateur. Pour un catalogue partagé, on écoute. `onSnapshot` renvoie une fonction `Unsubscribe` qu'il faut **toujours appeler en quittant la page**, sinon l'écoute continue et consomme le quota gratuit (50 000 lectures par jour).

**Tri côté appli** avec `Intl.Collator('fr')`, et pas avec `orderBy('titre')` de Firestore :
- Firestore trie octet par octet (les majuscules avant les minuscules, « É » après « Z ») ;
- `orderBy` exclut les documents sans le champ trié ;
- c'est acceptable tant que le catalogue tient en mémoire. Au-delà, il faudrait paginer.

## La liste (`src/views/LivresPage.vue`)

- `onMounted` → `startListening()`, `onUnmounted` → `stopListening()`. `startListening` coupe d'abord l'ancienne écoute (`stopListening?.()`), ce qui évite d'en avoir deux, par exemple après « Réessayer ».
- **4 états exclusifs** (`v-if` / `v-else-if` / `v-else`) : chargement (squelettes), erreur (« Réessayer »), catalogue vide, liste.
- **Recherche** : `livresFiltres` est un `computed`, recalculé automatiquement quand `livres` ou `recherche` changent.
  - `normaliser()` : `normalize('NFD')` sépare chaque lettre de son accent, puis la regex `[̀-ͯ]` supprime les accents, et `toLowerCase()` met en minuscules. « etranger » trouve « L'Étranger ».
  - On filtre localement, parce que Firestore ne sait pas faire de recherche « contient ».
- `:router-link="\`/livres/${livre.id}\`"` ouvre la fiche.
- La déconnexion coupe l'écoute **avant** `logout()`, sinon les règles renverraient `permission-denied`.

## La route `/livres/:id` (`src/router/index.ts`)

`:id` est un paramètre dynamique. `props: true` le transmet à la page comme une prop : `defineProps<{ id: string }>()`.

## La fiche (`src/views/LivrePage.vue`)

- Même structure : écoute du document, puis les états chargement, erreur, **introuvable** (lien périmé, ou livre supprimé par quelqu'un d'autre) et fiche.
- `details` est un `computed` qui ne garde que les informations renseignées (`.filter`).
- **Suppression** (`confirmDelete`) :
  1. `alertController.create(...)` ouvre une confirmation (jamais de suppression en un clic) ;
  2. `await alert.onDidDismiss()` attend le choix ; `role === 'destructive'` veut dire « Supprimer » ;
  3. `stopListening?.()` coupe l'écoute avant la suppression, sinon la page afficherait « plus au catalogue » ;
  4. `deleteLivre(id)`, puis `ionRouter.back()`, ou `navigate('/livres', 'back', 'replace')` si on est arrivé directement par l'URL ;
  5. un toast confirme la suppression.

## L'affichage (`src/utils/format.ts`)

- `Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 })` + ` Ar` donne `25 000 Ar`. ` ` est une espace insécable : « Ar » ne passe jamais seul à la ligne. On n'utilise pas `currency: 'MGA'`, qui afficherait le code ISO « MGA ».
- `Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' })` donne `3 décembre 2026`.
- Les formateurs sont créés une seule fois, car c'est coûteux.

## Les règles (`firestore.rules`)

À coller dans la console : Firestore Database → **Rules** → **Publier**.

- `estConnecte()` : `request.auth != null`.
- `livreValide()` : titre (1 à 200 caractères) et auteur (1 à 120) obligatoires, image d'environ 700 Ko maximum.
- `create` : `request.resource.data` est le document **qu'on veut écrire**. On exige `createdBy == request.auth.uid` : impossible d'ajouter un livre au nom de quelqu'un d'autre.
- `update` : `resource.data` est le document **actuellement en base**. On interdit de changer `createdBy`.
- `read` et `delete` : tout membre connecté.
- La console Firebase agit en administrateur : elle **contourne** les règles.

## Tester

1. Publier les règles.
2. Dans la console, créer la collection `livres` avec un document (ID automatique) : `titre` (string), `auteur` (string), `annee` et `pages` (int64), `prix` (int64, en ariary), etc.
3. `npm run dev`, se connecter : le livre apparaît dans le catalogue, et la fiche s'ouvre au toucher.
4. Ouvrir deux onglets et supprimer le livre dans l'un : il disparaît instantanément de l'autre.
