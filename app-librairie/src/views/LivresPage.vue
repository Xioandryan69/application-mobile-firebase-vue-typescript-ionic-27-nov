<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Catalogue</ion-title>
        <ion-buttons slot="end">
          <theme-toggle />
          <ion-button aria-label="Se déconnecter" title="Se déconnecter" @click="handleLogout">
            <ion-icon slot="icon-only" :icon="logOutOutline" />
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
      <ion-toolbar v-if="livres.length > 0" class="search-bar">
        <ion-searchbar
          v-model="recherche"
          placeholder="Titre ou auteur"
          :debounce="150"
          show-clear-button="focus"
          aria-label="Rechercher un livre"
        />
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="catalogue">
        <!-- Chargement : squelettes à la forme d'une ligne de livre -->
        <ion-list v-if="loading" lines="full" aria-busy="true" aria-label="Chargement du catalogue">
          <ion-item v-for="n in 5" :key="n">
            <div class="book">
              <ion-skeleton-text animated class="book__skeleton-cover" />
              <div class="book__text">
                <ion-skeleton-text animated style="width: 70%; height: 18px" />
                <ion-skeleton-text animated style="width: 45%" />
              </div>
            </div>
          </ion-item>
        </ion-list>

        <!-- Erreur -->
        <div v-else-if="errorMessage" class="state">
          <ion-icon class="state__icon state__icon--danger" :icon="cloudOfflineOutline" aria-hidden="true" />
          <h2 class="app-display state__title">Catalogue indisponible</h2>
          <p class="app-muted state__text">{{ errorMessage }}</p>
          <ion-button fill="outline" @click="startListening">
            <ion-icon slot="start" :icon="refreshOutline" />
            Réessayer
          </ion-button>
        </div>

        <!-- Catalogue vide -->
        <div v-else-if="livres.length === 0" class="state">
          <ion-icon class="state__icon" :icon="libraryOutline" aria-hidden="true" />
          <h2 class="app-display state__title">Aucun livre dans le catalogue</h2>
          <p class="app-muted state__text">Les livres ajoutés par les membres apparaîtront ici, triés par titre.</p>
          <ion-button router-link="/livres/nouveau">
            <ion-icon slot="start" :icon="addOutline" />
            Ajouter le premier livre
          </ion-button>
        </div>

        <!-- Liste -->
        <template v-else>
          <p class="app-muted app-numeric catalogue__count">
            {{ livresFiltres.length }} {{ livresFiltres.length > 1 ? 'livres' : 'livre' }}
          </p>

          <ion-list v-if="livresFiltres.length > 0" lines="full">
            <ion-item
              v-for="livre in livresFiltres"
              :key="livre.id"
              :router-link="`/livres/${livre.id}`"
              :detail="false"
            >
              <div class="book">
                <book-cover :id="livre.id" :titre="livre.titre" :couverture="livre.couverture" />
                <div class="book__text">
                  <h2 class="book__title">{{ livre.titre }}</h2>
                  <p class="book__author">{{ livre.auteur }}</p>
                  <p v-if="livre.annee || livre.genre" class="book__meta app-numeric">
                    {{ [livre.annee, livre.genre].filter(Boolean).join(', ') }}
                  </p>
                </div>
              </div>
            </ion-item>
          </ion-list>

          <div v-else class="state">
            <ion-icon class="state__icon" :icon="searchOutline" aria-hidden="true" />
            <h2 class="app-display state__title">Aucun résultat</h2>
            <p class="app-muted state__text">Aucun titre ni auteur ne correspond à « {{ recherche }} ».</p>
          </div>
        </template>
      </div>

      <!-- Bouton flottant : l'action principale, à portée de pouce -->
      <ion-fab v-if="livres.length > 0" slot="fixed" vertical="bottom" horizontal="end">
        <ion-fab-button router-link="/livres/nouveau" aria-label="Ajouter un livre" title="Ajouter un livre">
          <ion-icon :icon="addOutline" />
        </ion-fab-button>
      </ion-fab>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonButtons,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonItem,
  IonList,
  IonPage,
  IonSearchbar,
  IonSkeletonText,
  IonTitle,
  IonToolbar,
} from '@ionic/vue';
import type { Unsubscribe } from 'firebase/firestore';
import {
  addOutline,
  cloudOfflineOutline,
  libraryOutline,
  logOutOutline,
  refreshOutline,
  searchOutline,
} from 'ionicons/icons';
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { useRouter } from 'vue-router';

import BookCover from '@/components/BookCover.vue';
import ThemeToggle from '@/components/ThemeToggle.vue';
import { logout } from '@/services/auth.service';
import { getFirestoreErrorMessage, subscribeLivres } from '@/services/livres.service';
import type { Livre } from '@/types/livre';

const router = useRouter();

const livres = ref<Livre[]>([]);
const loading = ref(true);
const errorMessage = ref('');
const recherche = ref('');

let stopListening: Unsubscribe | null = null;

// Recherche sans tenir compte des accents ni de la casse ("eTRANGER" trouve "L'Étranger")
function normaliser(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

const livresFiltres = computed(() => {
  const terme = normaliser(recherche.value.trim());
  if (!terme) return livres.value;
  return livres.value.filter((livre) => normaliser(`${livre.titre} ${livre.auteur}`).includes(terme));
});

function startListening() {
  stopListening?.();
  loading.value = true;
  errorMessage.value = '';

  stopListening = subscribeLivres(
    (resultat) => {
      livres.value = resultat;
      loading.value = false;
    },
    (error) => {
      errorMessage.value = getFirestoreErrorMessage(error);
      loading.value = false;
    },
  );
}

onMounted(startListening);

// Quitter la page coupe l'écoute : plus de lectures Firestore inutiles
onUnmounted(() => stopListening?.());

async function handleLogout() {
  stopListening?.();
  await logout();
  await router.replace('/login');
}
</script>

<style scoped src="../styles/views/LivresPage.css"></style>
