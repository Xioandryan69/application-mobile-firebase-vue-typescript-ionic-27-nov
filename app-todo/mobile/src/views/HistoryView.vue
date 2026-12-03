<script setup lang="ts">
import { onMounted, ref } from 'vue';
import {
  IonBadge,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToast,
  IonToolbar,
  type RefresherCustomEvent,
} from '@ionic/vue';
import { apiService, type TaskHistoryEntry } from '../services/api.service';

const history = ref<TaskHistoryEntry[]>([]);
const toastMsg = ref<string | null>(null);

const loadHistory = async () => {
  try {
    history.value = await apiService.getTaskHistory();
  } catch (err) {
    toastMsg.value =
      err instanceof Error
        ? err.message
        : "Erreur lors du chargement de l'historique.";
  }
};

onMounted(loadHistory);

const handleRefresh = async (ev: RefresherCustomEvent) => {
  await loadHistory();
  ev.detail.complete();
};

const getEntryTitle = (entry: TaskHistoryEntry) => {
  if (typeof entry.details?.title === 'string') {
    return entry.details.title;
  }
  return entry.task_id ? `Tâche #${entry.task_id}` : 'Élément';
};
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Historique</IonTitle>
      </IonToolbar>
    </IonHeader>

    <IonContent class="ion-padding">
      <IonRefresher slot="fixed" @ionRefresh="handleRefresh">
        <IonRefresherContent />
      </IonRefresher>

      <IonList>
        <IonItem v-if="history.length === 0">
          <IonLabel color="medium">Aucune activité enregistrée.</IonLabel>
        </IonItem>

        <IonItem v-for="entry in history" :key="entry.id">
          <IonLabel>
            <h2>{{ getEntryTitle(entry) }}</h2>
            <p>{{ new Date(entry.created_at).toLocaleString() }}</p>
          </IonLabel>
          <IonBadge slot="end">{{ entry.action }}</IonBadge>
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