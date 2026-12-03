import { LocalNotifications } from '@capacitor/local-notifications';

import type { Livre } from '@/types/livre';

// Demande l'autorisation d'afficher des notifications (une seule fois : ensuite, le choix est mémorisé
// par le téléphone ou le navigateur). Renvoie true si on a le droit de notifier.
export async function autoriserNotifications(): Promise<boolean> {
  try {
    let { display } = await LocalNotifications.checkPermissions();
    if (display === 'prompt' || display === 'prompt-with-rationale') {
      ({ display } = await LocalNotifications.requestPermissions());
    }
    return display === 'granted';
  } catch {
    // Navigateur sans API Notification : on continue sans notifications
    return false;
  }
}

// Un id de notification doit être un entier 32 bits : on le dérive de l'id du livre
function notificationId(livreId: string): number {
  let hash = 0;
  for (const char of livreId) {
    hash = (hash * 31 + char.charCodeAt(0)) | 0;
  }
  return Math.abs(hash);
}

export async function notifierNouveauLivre(livre: Livre): Promise<void> {
  const ajoutePar = livre.createdByEmail ? ` Ajouté par ${livre.createdByEmail}.` : '';
  await LocalNotifications.schedule({
    notifications: [
      {
        id: notificationId(livre.id),
        title: 'Nouveau livre au catalogue',
        body: `${livre.titre}, de ${livre.auteur}.${ajoutePar}`,
        // extra : données libres, renvoyées quand on touche la notification
        extra: { livreId: livre.id },
      },
    ],
  });
}

// Appelle onOpen(livreId) quand l'utilisateur touche une notification
export function ecouterOuvertureNotifications(onOpen: (livreId: string) => void): void {
  void LocalNotifications.addListener('localNotificationActionPerformed', ({ notification }) => {
    const livreId: unknown = notification.extra?.livreId;
    if (typeof livreId === 'string') {
      onOpen(livreId);
    }
  });
}
