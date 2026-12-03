// Un livre du catalogue, tel que l'appli le manipule (un document de la collection "livres")
export interface Livre {
  id: string;
  titre: string;
  auteur: string;
  genre: string;
  editeur: string;
  annee: number | null;
  pages: number | null;
  isbn: string;
  prix: number | null;
  resume: string;
  couverture: string | null; // image en base64 ("data:image/jpeg;base64,..."), ajoutée à l'étape 3
  createdBy: string; // UID Firebase de la personne qui a ajouté le livre
  createdByEmail: string;
  createdAt: Date | null;
}
