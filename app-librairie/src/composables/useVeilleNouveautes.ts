import type { Unsubscribe } from 'firebase/firestore';
import { watch } from 'vue';
import { useRouter } from 'vue-router';

import { useAuth } from '@/composables/useAuth';
import { subscribeNouveauxLivres } from '@/services/livres.service';
import {
  autoriserNotifications,
  ecouterOuvertureNotifications,
  notifierNouveauLivre,
} from '@/services/notifications.service';

// À appeler une seule fois, dans App.vue : tant qu'un membre est connecté, chaque livre
// ajouté par quelqu'un d'autre déclenche une notification ; la toucher ouvre sa fiche.
export function useVeilleNouveautes(): void {
  const router = useRouter();
  const { user } = useAuth();

  let stopVeille: Unsubscribe | null = null;

  ecouterOuvertureNotifications((livreId) => {
    void router.push(`/livres/${livreId}`);
  });

  // immediate : s'exécute aussi au démarrage, si une session est déjà ouverte
  watch(
    user,
    async (currentUser) => {
      stopVeille?.();
      stopVeille = null;
      if (!currentUser) return;

      const autorise = await autoriserNotifications();
      // L'utilisateur a pu se déconnecter pendant la demande d'autorisation
      if (!autorise || user.value?.uid !== currentUser.uid) return;

      stopVeille = subscribeNouveauxLivres(currentUser.uid, (livre) => {
        void notifierNouveauLivre(livre);
      });
    },
    { immediate: true },
  );
}
