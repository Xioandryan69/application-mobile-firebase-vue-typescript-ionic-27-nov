<script setup lang="ts">
import { ref } from 'vue';
import {
  IonButton,
  IonCard,
  IonCardContent,
  IonCardHeader,
  IonCardTitle,
  IonContent,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonSpinner,
  IonText,
} from '@ionic/vue';
import { useAuth } from '../composables/useAuth';

const { login, register } = useAuth();

const mode = ref<'login' | 'register'>('login');
const email = ref('');
const password = ref('');
const submitting = ref(false);
const errorMsg = ref<string | null>(null);

const handleSegmentChange = (ev: CustomEvent) => {
  const val = ev.detail.value;
  if (val === 'login' || val === 'register') {
    mode.value = val;
    errorMsg.value = null;
  }
};

const handleSubmit = async () => {
  errorMsg.value = null;

  if (!email.value.trim() || !password.value.trim()) {
    errorMsg.value = 'Veuillez renseigner un email et un mot de passe.';
    return;
  }

  submitting.value = true;
  try {
    if (mode.value === 'login') {
      await login(email.value.trim(), password.value);
    } else {
      await register(email.value.trim(), password.value);
    }
  } catch (err) {
    errorMsg.value =
      err instanceof Error ? err.message : "Erreur lors de l'authentification.";
  } finally {
    submitting.value = false;
  }
};
</script>

<template>
  <IonPage>
    <IonContent class="ion-padding">
      <div style="max-width: 440px; margin: 32px auto">
        <IonCard>
          <IonCardHeader>
            <IonCardTitle>
              {{ mode === 'login' ? 'Connexion' : 'Créer un compte' }}
            </IonCardTitle>
          </IonCardHeader>
          <IonCardContent>
            <IonSegment
              :value="mode"
              style="margin-bottom: 16px"
              @ionChange="handleSegmentChange"
            >
              <IonSegmentButton value="login">
                <IonLabel>Connexion</IonLabel>
              </IonSegmentButton>
              <IonSegmentButton value="register">
                <IonLabel>Inscription</IonLabel>
              </IonSegmentButton>
            </IonSegment>

            <form @submit.prevent="handleSubmit">
              <IonItem lines="full">
                <IonLabel position="stacked">Email</IonLabel>
                <IonInput
                  type="email"
                  :value="email"
                  placeholder="nom@exemple.com"
                  required
                  @ionInput="email = String($event.detail.value ?? '')"
                />
              </IonItem>

              <IonItem lines="full" style="margin-top: 8px">
                <IonLabel position="stacked">Mot de passe</IonLabel>
                <IonInput
                  type="password"
                  :value="password"
                  placeholder="Minimum 6 caractères"
                  required
                  @ionInput="password = String($event.detail.value ?? '')"
                />
              </IonItem>

              <div v-if="errorMsg" style="margin-top: 12px">
                <IonText color="danger">
                  <small>{{ errorMsg }}</small>
                </IonText>
              </div>

              <IonButton
                expand="block"
                type="submit"
                :disabled="submitting"
                style="margin-top: 20px"
              >
                <IonSpinner v-if="submitting" name="crescent" />
                <template v-else>
                  {{ mode === 'login' ? 'Se connecter' : "S'inscrire" }}
                </template>
              </IonButton>
            </form>
          </IonCardContent>
        </IonCard>
      </div>
    </IonContent>
  </IonPage>
</template>