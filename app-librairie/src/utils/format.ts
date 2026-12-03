// Prix en ariary : nombre entier, milliers séparés par une espace, suivi de "Ar" (ex. 25 000 Ar)
const prixFormat = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' });

export function formatPrix(prix: number): string {
  // \u00A0 : espace insécable, "Ar" ne passe jamais seul à la ligne
  return `${prixFormat.format(prix)}\u00A0Ar`;
}

export function formatDate(date: Date): string {
  return dateFormat.format(date);
}
