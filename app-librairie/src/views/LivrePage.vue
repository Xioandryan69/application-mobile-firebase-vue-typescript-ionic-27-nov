<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/livres" text="" aria-label="Retour au catalogue" />
        </ion-buttons>
        <ion-buttons v-if="livre" slot="end">
          <ion-button
            :router-link="`/livres/${livre.id}/modifier`"
            aria-label="Modifier le livre"
            title="Modifier le livre"
          >
            <ion-icon slot="icon-only" :icon="createOutline" />
          </ion-button>
          <ion-button color="danger" aria-label="Supprimer le livre" title="Supprimer le livre" @click="confirmDelete">
            <ion-icon slot="icon-only" :icon="trashOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="fiche">
        <!-- Chargement -->
        <div v-if="loading" class="fiche__head" aria-busy="true">
          <ion-skeleton-text animated class="fiche__skeleton-cover" />
          <ion-skeleton-text animated style="width: 80%; height: 32px" />
          <ion-skeleton-text animated style="width: 50%" />
        </div>

        <!-- Erreur -->
        <div v-else-if="errorMessage" class="state">
          <ion-icon class="state__icon state__icon--danger" :icon="cloudOfflineOutline" aria-hidden="true" />
          <h1 class="app-display state__title">Fiche indisponible</h1>
          <p class="app-muted state__text">{{ errorMessage }}</p>
        </div>

        <!-- Livre introuvable (lien périmé, ou supprimé par quelqu'un d'autre) -->
        <div v-else-if="!livre" class="state">
          <ion-icon class="state__icon" :icon="bookOutline" aria-hidden="true" />
          <h1 class="app-display state__title">Ce livre n'est plus au catalogue</h1>
          <p class="app-muted state__text">Il a peut-être été supprimé par un autre membre.</p>
          <ion-button fill="outline" router-link="/livres" router-direction="back">Retour au catalogue</ion-button>
        </div>

        <!-- Fiche -->
        <template v-else>
          <div class="fiche__head">
            <book-cover :id="livre.id" :titre="livre.titre" :couverture="livre.couverture" size="lg" />
            <h1 class="app-display fiche__title">{{ livre.titre }}</h1>
            <p class="fiche__author">{{ livre.auteur }}</p>
            <p v-if="livre.prix !== null" class="fiche__price app-numeric">{{ formatPrix(livre.prix) }}</p>
          </div>

          <dl v-if="details.length > 0" class="catalog-card">
            <div v-for="detail in details" :key="detail.label" class="catalog-card__row">
              <dt>{{ detail.label }}</dt>
              <dd class="app-numeric">{{ detail.value }}</dd>
            </div>
          </dl>

          <section v-if="livre.resume" class="fiche__resume">
            <h2 class="fiche__section-title">Résumé</h2>
            <p>{{ livre.resume }}</p>
          </section>

          <p v-if="livre.createdByEmail" class="fiche__credit app-muted">
            Ajouté par {{ livre.createdByEmail
            }}<template v-if="livre.createdAt"> le {{ formatDate(livre.createdAt) }}</template>
          </p>
        </template>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  alertController,
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonPage,
  IonSkeletonText,
  IonToolbar,
  toastController,
  useIonRouter,
} from '@ionic/vue';
import type { Unsubscribe } from 'firebase/firestore';
import { bookOutline, cloudOfflineOutline, createOutline, trashOutline } from 'ionicons/icons';
import { computed, onMounted, onUnmounted, ref } from 'vue';

import BookCover from '@/components/BookCover.vue';
import { deleteLivre, getFirestoreErrorMessage, subscribeLivre } from '@/services/livres.service';
import type { Livre } from '@/types/livre';
import { formatDate, formatPrix } from '@/utils/format';

// L'id vient de l'URL /livres/:id (route déclarée avec props: true)
const props = defineProps<{ id: string }>();

const ionRouter = useIonRouter();

const livre = ref<Livre | null>(null);
const loading = ref(true);
const errorMessage = ref('');

let stopListening: Unsubscribe | null = null;

onMounted(() => {
  stopListening = subscribeLivre(
    props.id,
    (resultat) => {
      livre.value = resultat;
      loading.value = false;
    },
    (error) => {
      errorMessage.value = getFirestoreErrorMessage(error);
      loading.value = false;
    },
  );
});

onUnmounted(() => stopListening?.());

// La "fiche de catalogue" : seulement les informations renseignées
const details = computed(() => {
  if (!livre.value) return [];
  const { editeur, annee, pages, isbn, genre } = livre.value;
  return [
    { label: 'Éditeur', value: editeur },
    { label: 'Parution', value: annee ? String(annee) : '' },
    { label: 'Pages', value: pages ? String(pages) : '' },
    { label: 'Genre', value: genre },
    { label: 'ISBN', value: isbn },
  ].filter((detail) => detail.value);
});

async function confirmDelete() {
  if (!livre.value) return;
  const { id, titre } = livre.value;

  const alert = await alertController.create({
    header: 'Supprimer ce livre ?',
    message: `${titre} sera retiré du catalogue pour tous les membres.`,
    buttons: [
      { text: 'Annuler', role: 'cancel' },
      { text: 'Supprimer', role: 'destructive' },
    ],
  });
  await alert.present();

  const { role } = await alert.onDidDismiss();
  if (role !== 'destructive') return;

  try {
    // On coupe l'écoute avant de supprimer, sinon la page afficherait "plus au catalogue"
    stopListening?.();
    await deleteLivre(id);
    if (ionRouter.canGoBack()) {
      ionRouter.back();
    } else {
      ionRouter.navigate('/livres', 'back', 'replace');
    }
    await showToast(`${titre} a été supprimé.`);
  } catch (error) {
    await showToast(getFirestoreErrorMessage(error));
  }
}

async function showToast(message: string) {
  const toast = await toastController.create({ message, duration: 2500, position: 'bottom' });
  await toast.present();
}
</script>

<style scoped src="../styles/views/LivrePage.css"></style>
