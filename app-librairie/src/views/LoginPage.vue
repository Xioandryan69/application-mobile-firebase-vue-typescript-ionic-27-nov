<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="end">
          <theme-toggle />
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content>
      <div class="login">
        <book-shelf class="login__shelf" />

        <div class="login__brand">
          <h1 class="app-display login__title">Librairie</h1>
          <p class="app-muted login__lead">Consultez le catalogue et ajoutez les livres que vous connaissez.</p>
        </div>

        <ion-segment v-model="mode">
          <ion-segment-button value="login">
            <ion-label>Connexion</ion-label>
          </ion-segment-button>
          <ion-segment-button value="register">
            <ion-label>Inscription</ion-label>
          </ion-segment-button>
        </ion-segment>

        <form class="login__form" @submit.prevent="handleSubmit">
          <ion-input
            id="login-email"
            v-model="email"
            type="email"
            inputmode="email"
            autocomplete="email"
            label="E-mail"
            label-placement="floating"
            fill="outline"
            required
          >
            <ion-icon slot="start" :icon="mailOutline" aria-hidden="true" />
          </ion-input>

          <ion-input
            id="login-password"
            v-model="password"
            type="password"
            :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
            label="Mot de passe"
            label-placement="floating"
            fill="outline"
            :helper-text="mode === 'register' ? 'Au moins 6 caractères.' : undefined"
            required
          >
            <ion-icon slot="start" :icon="lockClosedOutline" aria-hidden="true" />
            <ion-input-password-toggle slot="end" color="medium" />
          </ion-input>

          <p v-if="errorMessage" class="login__error" role="alert">
            <ion-icon :icon="alertCircleOutline" aria-hidden="true" />
            <span>{{ errorMessage }}</span>
          </p>

          <ion-button type="submit" expand="block" :disabled="loading">
            <ion-spinner v-if="loading" name="crescent" />
            <span v-else>{{ mode === 'login' ? 'Se connecter' : 'Créer mon compte' }}</span>
          </ion-button>
        </form>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonInputPasswordToggle,
  IonLabel,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonToolbar,
} from '@ionic/vue';
import { alertCircleOutline, lockClosedOutline, mailOutline } from 'ionicons/icons';
import { ref, watch } from 'vue';
import { useRouter } from 'vue-router';

import BookShelf from '@/components/BookShelf.vue';
import ThemeToggle from '@/components/ThemeToggle.vue';
import { getAuthErrorMessage, login, register } from '@/services/auth.service';

const router = useRouter();

const mode = ref<'login' | 'register'>('login');
const email = ref('');
const password = ref('');
const loading = ref(false);
const errorMessage = ref('');

// Changer d'onglet efface l'erreur de l'autre mode
watch(mode, () => {
  errorMessage.value = '';
});

async function handleSubmit() {
  errorMessage.value = '';
  loading.value = true;

  try {
    if (mode.value === 'login') {
      await login(email.value.trim(), password.value);
    } else {
      await register(email.value.trim(), password.value);
    }
    // replace : la page de login ne reste pas dans l'historique (le bouton retour n'y revient pas)
    await router.replace('/livres');
  } catch (error) {
    errorMessage.value = getAuthErrorMessage(error);
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.login {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-5);
  max-width: 440px;
  margin-inline: auto;
  padding: var(--app-space-2) var(--app-space-4) var(--app-space-7);
}

.login__shelf {
  margin-top: var(--app-space-4);
}

.login__brand {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-2);
}

.login__title {
  margin: 0;
  font-size: var(--app-text-2xl);
  line-height: 1.1;
}

.login__lead {
  margin: 0;
  max-width: 32ch;
  font-size: var(--app-text-md);
  line-height: 1.5;
}

.login__form {
  display: flex;
  flex-direction: column;
  gap: var(--app-space-4);
}

.login__form ion-icon[slot='start'] {
  color: var(--app-muted);
  margin-inline-end: var(--app-space-2);
}

.login__error {
  display: flex;
  align-items: flex-start;
  gap: var(--app-space-2);
  margin: 0;
  color: var(--ion-color-danger);
  font-size: var(--app-text-sm);
  line-height: 1.4;
}

.login__error ion-icon {
  flex: none;
  font-size: 18px;
}

.login__form ion-button {
  margin: var(--app-space-2) 0 0;
}
</style>
