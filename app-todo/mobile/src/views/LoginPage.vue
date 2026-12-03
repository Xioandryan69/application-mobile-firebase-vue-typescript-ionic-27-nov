<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>{{ isRegisterMode ? 'Inscription' : 'Connexion' }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <ion-segment v-model="mode" class="ion-margin-bottom">
        <ion-segment-button value="login">
          <ion-label>Connexion</ion-label>
        </ion-segment-button>
        <ion-segment-button value="register">
          <ion-label>Inscription</ion-label>
        </ion-segment-button>
      </ion-segment>

      <ion-list>
        <ion-item>
          <ion-input
            v-model="email"
            type="email"
            label="Adresse e-mail"
            label-placement="floating"
            placeholder="exemple@domaine.com"
            required
          />
        </ion-item>

        <ion-item>
          <ion-input
            v-model="password"
            type="password"
            label="Mot de passe"
            label-placement="floating"
            placeholder="Minimum 6 caractères"
            required
          />
        </ion-item>
      </ion-list>

      <ion-text color="danger" v-if="errorMessage">
        <p class="ion-padding-start">{{ errorMessage }}</p>
      </ion-text>

      <ion-button
        expand="block"
        class="ion-margin-top"
        :disabled="loading"
        @click="handleSubmit"
      >
        <ion-spinner v-if="loading" name="crescent" />
        <span v-else>{{ isRegisterMode ? 'Créer mon compte' : 'Se connecter' }}</span>
      </ion-button>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonList,
  IonItem,
  IonInput,
  IonButton,
  IonText,
  IonSpinner,
} from '@ionic/vue';
import { loginWithEmail, registerWithEmail } from '../services/firebase/auth.service';

const router = useRouter();
const mode = ref<'login' | 'register'>('login');
const email = ref('');
const password = ref('');
const errorMessage = ref('');
const loading = ref(false);

const isRegisterMode = computed(() => mode.value === 'register');

function formatFirebaseError(code?: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Adresse e-mail invalide.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou mot de passe incorrect.';
    case 'auth/email-already-in-use':
      return 'Cette adresse e-mail est déjà utilisée.';
    case 'auth/weak-password':
      return 'Le mot de passe doit contenir au moins 6 caractères.';
    default:
      return 'Une erreur est survenue. Vérifie ta connexion et ta config Firebase.';
  }
}

async function handleSubmit() {
  errorMessage.value = '';
  if (!email.value || !password.value) {
    errorMessage.value = 'Veuillez remplir tous les champs.';
    return;
  }

  loading.value = true;
  try {
    if (isRegisterMode.value) {
      await registerWithEmail(email.value.trim(), password.value);
    } else {
      await loginWithEmail(email.value.trim(), password.value);
    }
    await router.replace('/home');
  } catch (err: any) {
    errorMessage.value = formatFirebaseError(err?.code);
  } finally {
    loading.value = false;
  }
}
</script>