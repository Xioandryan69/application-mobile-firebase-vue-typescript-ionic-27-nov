# 05 — Notifications locales sur les nouveaux livres

## Ce qu'on a fait

- `npm install @capacitor/local-notifications@9`
- Quand **un autre membre** ajoute un livre, l'appli affiche « Nouveau livre au catalogue ». La toucher ouvre la fiche du livre.

| Fichier | Rôle |
|---|---|
| `src/services/notifications.service.ts` | Permission, affichage d'une notification, écoute des clics |
| `src/services/livres.service.ts` | `subscribeNouveauxLivres` : veille sur les ajouts des autres |
| `src/composables/useVeilleNouveautes.ts` | Démarre la veille à la connexion, l'arrête à la déconnexion |
| `src/App.vue` | Appelle `useVeilleNouveautes()` une seule fois, pour toute l'appli |

## Le principe

```
Membre B ajoute un livre ──► Firestore ──(temps réel)──► appli du membre A
                                                          │ onSnapshot : docChanges() = "added"
                                                          ▼
                                                LocalNotifications.schedule()
                                                          │ A touche la notification
                                                          ▼
                                                router.push('/livres/<id>')
```

C'est une notification **locale** : l'appli l'affiche elle-même quand Firestore lui signale un ajout. Le « backend sur Firebase », c'est Firestore qui pousse l'information en temps réel.

## `notifications.service.ts`

- `autoriserNotifications()` : `checkPermissions()`, puis `requestPermissions()` si la permission n'a jamais été demandée (`prompt`). La réponse est mémorisée par le système. Android 13+ exige `POST_NOTIFICATIONS`, que le plugin déclare lui-même.
- `notifierNouveauLivre(livre)` : `schedule({ notifications: [...] })`.
  - `id` est un entier 32 bits, dérivé de l'id du livre par hachage (`| 0` garde le calcul sur 32 bits). Même livre, même id : pas de doublon.
  - `extra: { livreId }` : des données libres, renvoyées quand on touche la notification.
- `ecouterOuvertureNotifications(onOpen)` : l'événement `localNotificationActionPerformed`, puis on lit `notification.extra.livreId`.

## `subscribeNouveauxLivres(userId, onAdded)`

- `snapshot.docChanges()` liste les changements depuis l'instantané précédent : `added`, `modified` ou `removed`. On ne garde que `added`.
- **Le premier instantané est ignoré** : il contient tout le catalogue existant, où chaque livre apparaît comme `added`.
- **On ignore ses propres ajouts** : `createdBy === userId`, ou `metadata.hasPendingWrites` (écriture locale pas encore confirmée, donc la nôtre).
- Le gestionnaire d'erreur ne fait rien : au moment de la déconnexion, les règles peuvent refuser la veille juste avant qu'on l'arrête.
- Les écoutes sur la même requête sont regroupées par le SDK : pas de lectures en double.

## `useVeilleNouveautes()`

- `watch(user, …, { immediate: true })` : s'exécute à chaque connexion ou déconnexion, et aussi au démarrage (`immediate`).
- Arrête l'ancienne veille, puis demande la permission et démarre la nouvelle veille si quelqu'un est connecté.
- `user.value?.uid !== currentUser.uid` : l'utilisateur a pu se déconnecter pendant la demande de permission. C'est une **condition de course** à prévoir quand on mélange `await` et des événements.

## Tester

Deux comptes : une fenêtre normale (compte A, autoriser les notifications) et une fenêtre privée (compte B). B ajoute un livre, A reçoit la notification, le clic ouvre la fiche.

## Limite

La veille ne fonctionne que si l'appli tourne (premier plan ou arrière-plan récent). Recevoir une notification appli fermée demande du **push** (Firebase Cloud Messaging) envoyé par un serveur (Cloud Functions), qui exige le plan **Blaze**, payant, donc exclu ici. Variante gratuite : un push FCM envoyé à la main depuis la console.
