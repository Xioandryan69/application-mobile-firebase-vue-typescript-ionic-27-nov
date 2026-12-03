// Taille maximale de l'image en base64 (en caractères). Un document Firestore est limité
// à 1 Mo au total, et les règles refusent une couverture de plus de 700 000 caractères.
const MAX_BASE64_LENGTH = 500_000;

// Une couverture est au format 2:3 : 600 × 900 px suffisent largement pour un écran de téléphone
const MAX_WIDTH = 600;
const MAX_HEIGHT = 900;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Impossible de lire l'image."));
    image.src = src;
  });
}

// Redimensionne l'image puis l'encode en JPEG base64, en baissant la qualité
// jusqu'à passer sous MAX_BASE64_LENGTH.
export async function compressImage(src: string): Promise<string> {
  const image = await loadImage(src);

  // On réduit sans jamais agrandir, en gardant les proportions
  const scale = Math.min(1, MAX_WIDTH / image.naturalWidth, MAX_HEIGHT / image.naturalHeight);
  const width = Math.round(image.naturalWidth * scale);
  const height = Math.round(image.naturalHeight * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error("Impossible de traiter l'image.");
  }
  context.drawImage(image, 0, 0, width, height);

  for (const quality of [0.8, 0.7, 0.6, 0.5, 0.4]) {
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    if (dataUrl.length <= MAX_BASE64_LENGTH) {
      return dataUrl;
    }
  }
  throw new Error('Image trop lourde, même compressée. Essayez une autre photo.');
}
