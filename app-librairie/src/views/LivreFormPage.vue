<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="id ? `/livres/${id}` : '/livres'" text="" aria-label="Annuler" />
        </ion-buttons>
        <ion-title>{{ id ? 'Modifier le livre' : 'Nouveau livre' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div v-if="loading" class="form-page form-page--loading" aria-busy="true">
        <ion-spinner name="crescent" />
      </div>

      <div v-else-if="notFound" class="form-page state">
        <ion-icon class="state__icon" :icon="bookOutline" aria-hidden="true" />
        <h1 class="app-display state__title">Ce livre n'est plus au catalogue</h1>
        <ion-button fill="outline" router-link="/livres" router-direction="back">Retour au catalogue</ion-button>
      </div>

      <form v-else class="form-page" novalidate @submit.prevent="handleSubmit">
        <!-- Couverture -->
        <section class="cover-field">
          <button type="button" class="cover-field__slot" :disabled="pickingCover" @click="openCoverMenu">
            <img v-if="couverture" class="cover-field__image" :src="couverture" alt="Aperçu de la couverture" />
            <span v-else class="cover-field__empty">
              <ion-spinner v-if="pickingCover" name="crescent" />
              <ion-icon v-else :icon="cameraOutline" aria-hidden="true" />
              <span>Ajouter une couverture</span>
            </span>
          </button>
          <div class="cover-field__side">
            <p class="cover-field__label">Couverture</p>
            <p class="app-muted cover-field__hint">
              Photo ou image de la galerie. Elle est compressée automatiquement.
            </p>
            <ion-button v-if="couverture" fill="clear" size="small" :disabled="pickingCover" @click="openCoverMenu">
              <ion-icon slot="start" :icon="swapHorizontalOutline" />
              Changer
            </ion-button>
          </div>
        </section>

        <!-- Identité du livre -->
        <fieldset class="group">
          <legend class="group__title">Le livre</legend>
          <ion-input
            id="livre-titre"
            v-model="form.titre"
            label="Titre"
            label-placement="floating"
            fill="outline"
            :maxlength="200"
            :class="{ 'ion-invalid ion-touched': errors.titre }"
            :error-text="errors.titre"
            required
          />
          <ion-input
            id="livre-auteur"
            v-model="form.auteur"
            label="Auteur"
            label-placement="floating"
            fill="outline"
            :maxlength="120"
            :class="{ 'ion-invalid ion-touched': errors.auteur }"
            :error-text="errors.auteur"
            required
          />
          <ion-select
            id="livre-genre"
            v-model="form.genre"
            label="Genre"
            label-placement="floating"
            fill="outline"
            interface="action-sheet"
            cancel-text="Annuler"
          >
            <ion-select-option value="">Non précisé</ion-select-option>
            <ion-select-option v-for="genre in GENRES" :key="genre" :value="genre">{{ genre }}</ion-select-option>
          </ion-select>
        </fieldset>

        <!-- Fiche de catalogue -->
        <fieldset class="group">
          <legend class="group__title">Fiche de catalogue</legend>
          <ion-input
            id="livre-editeur"
            v-model="form.editeur"
            label="Éditeur"
            label-placement="floating"
            fill="outline"
            :maxlength="120"
          />
          <div class="group__row">
            <ion-input
              id="livre-annee"
              v-model="form.annee"
              label="Parution"
              label-placement="floating"
              fill="outline"
              inputmode="numeric"
              placeholder="1942"
              :maxlength="4"
              :class="{ 'ion-invalid ion-touched': errors.annee }"
              :error-text="errors.annee"
            />
            <ion-input
              id="livre-pages"
              v-model="form.pages"
              label="Pages"
              label-placement="floating"
              fill="outline"
              inputmode="numeric"
              :maxlength="5"
              :class="{ 'ion-invalid ion-touched': errors.pages }"
              :error-text="errors.pages"
            />
          </div>
          <ion-input
            id="livre-isbn"
            v-model="form.isbn"
            label="ISBN"
            label-placement="floating"
            fill="outline"
            helper-text="10 ou 13 caractères, tirets acceptés"
            :maxlength="17"
            :class="{ 'ion-invalid ion-touched': errors.isbn }"
            :error-text="errors.isbn"
          />
          <ion-input
            id="livre-prix"
            v-model="form.prix"
            label="Prix"
            label-placement="floating"
            fill="outline"
            inputmode="numeric"
            :maxlength="10"
            :class="{ 'ion-invalid ion-touched': errors.prix }"
            :error-text="errors.prix"
          >
            <span slot="end" class="app-muted">Ar</span>
          </ion-input>
        </fieldset>

        <!-- Résumé -->
        <fieldset class="group">
          <legend class="group__title">Résumé</legend>
          <ion-textarea
            id="livre-resume"
            v-model="form.resume"
            label="Résumé"
            label-placement="floating"
            fill="outline"
            :auto-grow="true"
            :rows="4"
            :maxlength="2000"
            :counter="true"
          />
        </fieldset>

        <p v-if="submitError" class="form-error" role="alert">
          <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
          <span>{{ submitError }}</span>
        </p>

        <ion-button type="submit" expand="block" :disabled="saving || pickingCover">
          <ion-spinner v-if="saving" name="crescent" />
          <span v-else>{{ id ? 'Enregistrer les modifications' : 'Ajouter le livre' }}</span>
        </ion-button>
      </form>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  actionSheetController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonPage,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  toastController,
  useIonRouter,
} from '@ionic/vue';
import {
  alertCircleOutline,
  bookOutline,
  cameraOutline,
  imagesOutline,
  swapHorizontalOutline,
  trashOutline,
} from 'ionicons/icons';
import { onMounted, reactive, ref } from 'vue';

import { useAuth } from '@/composables/useAuth';
import { choisirCouverture, type SourceCouverture } from '@/services/couverture.service';
import { addLivre, getFirestoreErrorMessage, getLivre, updateLivre } from '@/services/livres.service';
import { GENRES, type LivreInput } from '@/types/livre';

// id présent : modification (/livres/:id/modifier) ; absent : ajout (/livres/nouveau)
const props = defineProps<{ id?: string }>();

const ionRouter = useIonRouter();
const { user } = useAuth();

// Les champs sont des textes tant qu'on tape ; on les convertit à l'enregistrement
const form = reactive({
  titre: '',
  auteur: '',
  genre: '',
  editeur: '',
  annee: '',
  pages: '',
  isbn: '',
  prix: '',
  resume: '',
});
const couverture = ref<string | null>(null);

type Champ = 'titre' | 'auteur' | 'annee' | 'pages' | 'isbn' | 'prix';
const errors = reactive<Partial<Record<Champ, string>>>({});

const loading = ref(Boolean(props.id));
const notFound = ref(false);
const saving = ref(false);
const pickingCover = ref(false);
const submitError = ref('');

// Mode modification : on pré-remplit le formulaire avec le livre actuel
onMounted(async () => {
  if (!props.id) return;
  try {
    const livre = await getLivre(props.id);
    if (!livre) {
      notFound.value = true;
      return;
    }
    Object.assign(form, {
      titre: livre.titre,
      auteur: livre.auteur,
      genre: livre.genre,
      editeur: livre.editeur,
      annee: livre.annee?.toString() ?? '',
      pages: livre.pages?.toString() ?? '',
      isbn: livre.isbn,
      prix: livre.prix?.toString() ?? '',
      resume: livre.resume,
    });
    couverture.value = livre.couverture;
  } catch (error) {
    submitError.value = getFirestoreErrorMessage(error);
  } finally {
    loading.value = false;
  }
});

// "" → null ; "1 942" → 1942 ; "19a2" → undefined (invalide)
function parseEntier(value: string): number | null | undefined {
  const cleaned = String(value ?? '').replace(/\s/g, '');
  if (!cleaned) return null;
  return /^\d+$/.test(cleaned) ? Number(cleaned) : undefined;
}

// Vérifie le formulaire ; renvoie le livre prêt à enregistrer, ou null s'il y a des erreurs
function validate(): LivreInput | null {
  for (const champ of Object.keys(errors) as Champ[]) delete errors[champ];

  const titre = form.titre.trim();
  const auteur = form.auteur.trim();
  if (!titre) errors.titre = 'Le titre est obligatoire.';
  if (!auteur) errors.auteur = "L'auteur est obligatoire.";

  const anneeMax = new Date().getFullYear();
  const annee = parseEntier(form.annee);
  if (annee === undefined || (annee !== null && (annee < 1 || annee > anneeMax))) {
    errors.annee = `Une année entre 1 et ${anneeMax}.`;
  }

  const pages = parseEntier(form.pages);
  if (pages === undefined || pages === 0) errors.pages = 'Un nombre de pages positif.';

  const prix = parseEntier(form.prix);
  if (prix === undefined) errors.prix = 'Un montant entier en ariary, sans virgule.';

  // ISBN : on retire tirets et espaces, puis 10 ou 13 caractères (le dernier peut être X)
  const isbn = form.isbn.replace(/[\s-]/g, '').toUpperCase();
  if (isbn && !/^(\d{9}[\dX]|\d{13})$/.test(isbn)) {
    errors.isbn = 'Un ISBN a 10 ou 13 caractères (ex. 978-2-07-036002-4).';
  }

  if (Object.keys(errors).length > 0) return null;

  return {
    titre,
    auteur,
    genre: form.genre,
    editeur: form.editeur.trim(),
    annee: annee ?? null,
    pages: pages ?? null,
    isbn,
    prix: prix ?? null,
    resume: form.resume.trim(),
    couverture: couverture.value,
  };
}

async function openCoverMenu() {
  const buttons = [
    { text: 'Prendre une photo', icon: cameraOutline, data: 'camera' },
    { text: 'Choisir dans la galerie', icon: imagesOutline, data: 'galerie' },
    ...(couverture.value
      ? [{ text: 'Retirer la couverture', icon: trashOutline, role: 'destructive', data: 'retirer' }]
      : []),
    { text: 'Annuler', role: 'cancel' },
  ];
  const sheet = await actionSheetController.create({ header: 'Couverture', buttons });
  await sheet.present();

  const { data } = await sheet.onDidDismiss<string>();
  if (data === 'retirer') {
    couverture.value = null;
  } else if (data === 'camera' || data === 'galerie') {
    await pickCover(data);
  }
}

async function pickCover(source: SourceCouverture) {
  pickingCover.value = true;
  try {
    const image = await choisirCouverture(source);
    if (image) couverture.value = image;
  } catch (error) {
    await showToast(error instanceof Error ? error.message : "Impossible d'ajouter cette image.");
  } finally {
    pickingCover.value = false;
  }
}

async function handleSubmit() {
  submitError.value = '';
  const livre = validate();
  if (!livre || !user.value) return;

  saving.value = true;
  try {
    if (props.id) {
      await updateLivre(props.id, livre);
      ionRouter.back();
      await showToast('Modifications enregistrées.');
    } else {
      const newId = await addLivre(livre, user.value);
      // replace : le bouton retour depuis la fiche ramène au catalogue, pas au formulaire
      ionRouter.navigate(`/livres/${newId}`, 'forward', 'replace');
      await showToast(`${livre.titre} a été ajouté au catalogue.`);
    }
  } catch (error) {
    submitError.value = getFirestoreErrorMessage(error);
  } finally {
    saving.value = false;
  }
}

async function showToast(message: string) {
  const toast = await toastController.create({ message, duration: 2500, position: 'bottom' });
  await toast.present();
}
</script>

<style scoped src="../styles/views/LivreFormPage.css"></style>
