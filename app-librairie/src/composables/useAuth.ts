import { onAuthStateChanged, type User } from 'firebase/auth';
import { ref, type Ref } from 'vue';

import { auth } from '@/firebase';

// Déclarés hors de la fonction : tous les composants partagent le même état
const user = ref<User | null>(null);

// Promesse résolue dès que Firebase a vérifié s'il existe une session sauvegardée
const authReady = new Promise<void>((resolve) => {
  onAuthStateChanged(auth, (currentUser) => {
    user.value = currentUser;
    resolve();
  });
});

export function useAuth(): { user: Ref<User | null>; authReady: Promise<void> } {
  return { user, authReady };
}
