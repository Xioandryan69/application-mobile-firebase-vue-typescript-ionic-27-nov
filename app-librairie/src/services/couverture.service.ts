import { Camera } from '@capacitor/camera';

import { compressImage } from '@/utils/image';

export type SourceCouverture = 'camera' | 'galerie';

// Ouvre l'appareil photo ou la galerie, puis renvoie l'image compressée en base64.
// Renvoie null si l'utilisateur annule.
export async function choisirCouverture(source: SourceCouverture): Promise<string | null> {
  try {
    // targetWidth/targetHeight : le téléphone réduit déjà la photo (Android et iOS seulement)
    const options = { quality: 80, targetWidth: 900, targetHeight: 1350 };
    const media =
      source === 'camera' ? await Camera.takePhoto(options) : (await Camera.chooseFromGallery(options)).results[0];

    // webPath : une URL que la WebView sait afficher, quelle que soit la plateforme
    const src = media?.webPath ?? (media?.thumbnail ? `data:image/jpeg;base64,${media.thumbnail}` : null);
    if (!src) return null;

    return await compressImage(src);
  } catch (error) {
    // Le plugin signale une annulation par une erreur : ce n'en est pas une pour nous
    if (error instanceof Error && /cancel/i.test(error.message)) {
      return null;
    }
    throw error;
  }
}
