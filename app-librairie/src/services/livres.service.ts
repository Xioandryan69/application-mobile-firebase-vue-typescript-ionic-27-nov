import { FirebaseError } from 'firebase/app';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  Timestamp,
  type DocumentData,
  type DocumentSnapshot,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/firebase';
import type { Livre } from '@/types/livre';

const livresCollection = collection(db, 'livres');

// Tri alphabétique "à la française" : ignore la casse et les accents (É se range avec E)
const collator = new Intl.Collator('fr', { sensitivity: 'base', numeric: true });

function texte(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function nombre(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

// Firestore ne garantit pas la forme des données : on convertit chaque document
// en Livre propre, avec des valeurs par défaut pour les champs absents.
function toLivre(snapshot: DocumentSnapshot<DocumentData>): Livre {
  const data = snapshot.data() ?? {};
  return {
    id: snapshot.id,
    titre: texte(data.titre) || 'Sans titre',
    auteur: texte(data.auteur) || 'Auteur inconnu',
    genre: texte(data.genre),
    editeur: texte(data.editeur),
    annee: nombre(data.annee),
    pages: nombre(data.pages),
    isbn: texte(data.isbn),
    prix: nombre(data.prix),
    resume: texte(data.resume),
    couverture: texte(data.couverture) || null,
    createdBy: texte(data.createdBy),
    createdByEmail: texte(data.createdByEmail),
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : null,
  };
}

// Écoute en temps réel de tout le catalogue : le callback est rappelé à chaque
// ajout, modification ou suppression, même faits par un autre utilisateur.
// Renvoie la fonction à appeler pour arrêter l'écoute.
export function subscribeLivres(onChange: (livres: Livre[]) => void, onError: (error: unknown) => void): Unsubscribe {
  return onSnapshot(
    livresCollection,
    (snapshot) => {
      const livres = snapshot.docs.map(toLivre).sort((a, b) => collator.compare(a.titre, b.titre));
      onChange(livres);
    },
    onError,
  );
}

// Écoute en temps réel d'un seul livre ; null s'il n'existe pas (ou plus)
export function subscribeLivre(
  id: string,
  onChange: (livre: Livre | null) => void,
  onError: (error: unknown) => void,
): Unsubscribe {
  return onSnapshot(
    doc(livresCollection, id),
    (snapshot) => onChange(snapshot.exists() ? toLivre(snapshot) : null),
    onError,
  );
}

export async function deleteLivre(id: string): Promise<void> {
  await deleteDoc(doc(livresCollection, id));
}

export function getFirestoreErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'permission-denied':
        return "Vous n'avez pas l'autorisation d'accéder à ces données.";
      case 'unavailable':
        return 'Connexion au serveur impossible. Vérifiez votre accès à Internet.';
      default:
        return error.message;
    }
  }
  return 'Une erreur inattendue est survenue.';
}
