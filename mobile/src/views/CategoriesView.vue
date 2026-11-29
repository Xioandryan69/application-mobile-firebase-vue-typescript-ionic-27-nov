<script setup lang="ts">
import { onMounted, ref } from 'vue';
import {
  IonBadge,
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonTitle,
  IonToast,
  IonToolbar,
} from '@ionic/vue';
import { apiService, type Category } from '../services/api.service';

const COLOR_PRESETS = ['#3880ff', '#2dd36f', '#ffc409', '#eb445a', '#6f42c1'] as const;

const categories = ref<Category[]>([]);
const name = ref('');
const color = ref<string>(COLOR_PRESETS[0]);
const saving = ref(false);
const toastMsg = ref<string | null>(null);

const loadCategories = async () => {
  try {
    categories.value = await apiService.getCategories();
  } catch (err) {
    toastMsg.value =
      err instanceof Error ? err.message : 'Erreur de chargement.';
  }
};

onMounted(loadCategories);

const handleCreate = async () => {
  if (!name.value.trim()) {
    toastMsg.value = 'Le nom de la catégorie est requis.';
    return;
  }

  saving.value = true;
  try {
    await apiService.createCategory(name.value.trim(), color.value);
    name.value = '';
    await loadCategories();
    toastMsg.value = 'Catégorie créée.';
  } catch (err) {
    toastMsg.value =
      err instanceof Error ? err.message : 'Erreur lors de la création.';
  } finally {
    saving.value = false;
  }
};
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Catégories</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent class="ion-padding">
      <IonList inset>
        <IonItem>
          <IonInput
            label="Nom de la catégorie"
            label-placement="stacked"
            placeholder="Ex. Travail, Courses..."
            :value="name"
            @ionInput="name = String($event.detail.value ?? '')"
          />
        </IonItem>
        <IonItem>
          <IonLabel position="stacked">Couleur</IonLabel>
          <div style="display: flex; gap: 8px; padding: 8px 0">
            <button
              v-for="preset in COLOR_PRESETS"
              :key="preset"
              type="button"
              :aria-label="`Couleur ${preset}`"
              :style="{
                width: '28px',
                height: '28px',
                borderRadius: '50%',
                backgroundColor: preset,
                border:
                  color === preset
                    ? '3px solid #000'
                    : '1px solid rgba(0,0,0,0.2)',
                cursor: 'pointer',
              }"
              @click="color = preset"
            />
          </div>
        </IonItem>
      </IonList>

      <IonButton
        expand="block"
        :disabled="saving"
        style="margin-bottom: 16px"
        @click="handleCreate"
      >
        {{ saving ? 'Création...' : 'Créer la catégorie' }}
      </IonButton>

      <IonList>
        <IonItem v-for="cat in categories" :key="cat.id">
          <IonLabel>{{ cat.name }}</IonLabel>
          <IonBadge
            slot="end"
            :style="{ backgroundColor: cat.color || '#3880ff' }"
          >
            {{ cat.color }}
          </IonBadge>
        </IonItem>
      </IonList>

      <IonToast
        :is-open="toastMsg !== null"
        :message="toastMsg ?? ''"
        :duration="2500"
        @didDismiss="toastMsg = null"
      />
    </IonContent>
  </IonPage>
</template>