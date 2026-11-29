<template>
  <ion-page>
    <ion-header>
      <ion-toolbar>
        <ion-title>Mes Tâches</ion-title>
        <ion-buttons slot="end">
          <ion-button color="danger" @click="handleLogout">Déconnexion</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <p>Connecté en tant que : <strong>{{ userEmail }}</strong></p>

      <ion-button expand="block" fill="outline" @click="testToken">
        Tester le jeton ID Firebase (pour le backend)
      </ion-button>

      <ion-text color="success" v-if="tokenPreview">
        <p class="ion-margin-top">Jeton récupéré : {{ tokenPreview }}</p>
      </ion-text>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonText,
} from '@ionic/vue';
import { auth } from '../services/firebase/config';
import { logoutUser, getCurrentIdToken } from '../services/firebase/auth.service';

const router = useRouter();
const userEmail = ref('');
const tokenPreview = ref('');

onMounted(() => {
  userEmail.value = auth.currentUser?.email ?? 'Utilisateur inconnu';
});

async function testToken() {
  const token = await getCurrentIdToken();
  if (token) {
    tokenPreview.value = `${token.slice(0, 28)}...`;
  }
}

async function handleLogout() {
  await logoutUser();
  await router.replace('/login');
}
</script>