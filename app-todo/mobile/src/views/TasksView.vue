<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import {
  IonBadge,
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonModal,
  IonPage,
  IonRefresher,
  IonRefresherContent,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonTitle,
  IonToast,
  IonToolbar,
  type RefresherCustomEvent,
} from '@ionic/vue';
import { add, createOutline, logOutOutline, trashOutline } from 'ionicons/icons';
import { apiService, type Category, type Task } from '../services/api.service';
import { useAuth } from '../composables/useAuth';

const { user, logout } = useAuth();

const tasks = ref<Task[]>([]);
const categories = ref<Category[]>([]);
const selectedCategoryId = ref<number | 'all'>('all');

// Création rapide
const newTitle = ref('');
const newDescription = ref('');
const newCategoryId = ref<number | ''>('');
const creating = ref(false);

// Édition
const editingTask = ref<Task | null>(null);
const editTitle = ref('');
const editDescription = ref('');
const editCategoryId = ref<number | ''>('');
const savingEdit = ref(false);

const toastMsg = ref<string | null>(null);

const loadData = async () => {
  try {
    const [cats, taskList] = await Promise.all([
      apiService.getCategories(),
      apiService.getTasks(
        selectedCategoryId.value === 'all' ? undefined : selectedCategoryId.value
      ),
    ]);
    categories.value = cats;
    tasks.value = taskList;
  } catch (err) {
    toastMsg.value =
      err instanceof Error ? err.message : 'Erreur de chargement des tâches.';
  }
};

onMounted(loadData);
watch(selectedCategoryId, loadData);

const handleRefresh = async (ev: RefresherCustomEvent) => {
  await loadData();
  ev.detail.complete();
};

const handleCreateTask = async () => {
  if (!newTitle.value.trim()) {
    toastMsg.value = 'Le titre est obligatoire.';
    return;
  }

  creating.value = true;
  try {
    await apiService.createTask({
      title: newTitle.value.trim(),
      description: newDescription.value.trim() || null,
      category_id: newCategoryId.value === '' ? null : newCategoryId.value,
    });
    newTitle.value = '';
    newDescription.value = '';
    newCategoryId.value = '';
    await loadData();
    toastMsg.value = 'Tâche ajoutée.';
  } catch (err) {
    toastMsg.value =
      err instanceof Error ? err.message : 'Erreur lors de la création.';
  } finally {
    creating.value = false;
  }
};

const handleToggleCompleted = async (task: Task) => {
  try {
    await apiService.updateTask(task.id, {
      is_completed: !task.is_completed,
    });
    await loadData();
  } catch (err) {
    toastMsg.value =
      err instanceof Error ? err.message : 'Erreur lors de la mise à jour.';
  }
};

const openEditModal = (task: Task) => {
  editingTask.value = task;
  editTitle.value = task.title;
  editDescription.value = task.description ?? '';
  editCategoryId.value = task.category_id ?? '';
};

const handleSaveEdit = async () => {
  if (!editingTask.value) return;
  if (!editTitle.value.trim()) {
    toastMsg.value = 'Le titre ne peut pas être vide.';
    return;
  }

  savingEdit.value = true;
  try {
    await apiService.updateTask(editingTask.value.id, {
      title: editTitle.value.trim(),
      description: editDescription.value.trim() || null,
      category_id: editCategoryId.value === '' ? null : editCategoryId.value,
    });
    editingTask.value = null;
    await loadData();
    toastMsg.value = 'Tâche modifiée.';
  } catch (err) {
    toastMsg.value =
      err instanceof Error ? err.message : 'Erreur lors de la modification.';
  } finally {
    savingEdit.value = false;
  }
};

const handleDeleteTask = async (taskId: number) => {
  try {
    await apiService.deleteTask(taskId);
    await loadData();
    toastMsg.value = 'Tâche supprimée.';
  } catch (err) {
    toastMsg.value =
      err instanceof Error ? err.message : 'Erreur lors de la suppression.';
  }
};
</script>

<template>
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Mes Tâches</IonTitle>
        <IonButtons slot="end">
          <IonButton :title="user?.email ?? 'Déconnexion'" @click="logout">
            <IonIcon slot="icon-only" :icon="logOutOutline" />
          </IonButton>
        </IonButtons>
      </IonToolbar>
    </IonHeader>

    <IonContent class="ion-padding">
      <IonRefresher slot="fixed" @ionRefresh="handleRefresh">
        <IonRefresherContent />
      </IonRefresher>

      <!-- Création rapide -->
      <IonList inset>
        <IonItem>
          <IonInput
            label="Nouvelle tâche"
            label-placement="stacked"
            placeholder="Ex. Préparer la démo"
            :value="newTitle"
            @ionInput="newTitle = String($event.detail.value ?? '')"
          />
        </IonItem>
        <IonItem>
          <IonTextarea
            label="Description"
            label-placement="stacked"
            placeholder="Détails optionnels..."
            :value="newDescription"
            @ionInput="newDescription = String($event.detail.value ?? '')"
          />
        </IonItem>
        <IonItem>
          <IonSelect
            label="Catégorie"
            label-placement="stacked"
            placeholder="Aucune"
            :value="newCategoryId"
            @ionChange="
              newCategoryId =
                $event.detail.value === '' || $event.detail.value == null
                  ? ''
                  : Number($event.detail.value)
            "
          >
            <IonSelectOption value="">Aucune</IonSelectOption>
            <IonSelectOption
              v-for="cat in categories"
              :key="cat.id"
              :value="cat.id"
            >
              {{ cat.name }}
            </IonSelectOption>
          </IonSelect>
        </IonItem>
      </IonList>

      <IonButton
        expand="block"
        :disabled="creating"
        style="margin-bottom: 16px"
        @click="handleCreateTask"
      >
        <IonIcon slot="start" :icon="add" />
        {{ creating ? 'Ajout...' : 'Ajouter la tâche' }}
      </IonButton>

      <!-- Filtre par catégorie -->
      <IonItem lines="full" style="margin-bottom: 8px">
        <IonSelect
          label="Filtrer par catégorie"
          :value="selectedCategoryId"
          @ionChange="
            selectedCategoryId =
              $event.detail.value === 'all' ? 'all' : Number($event.detail.value)
          "
        >
          <IonSelectOption value="all">Toutes les catégories</IonSelectOption>
          <IonSelectOption
            v-for="cat in categories"
            :key="cat.id"
            :value="cat.id"
          >
            {{ cat.name }}
          </IonSelectOption>
        </IonSelect>
      </IonItem>

      <!-- Liste des tâches -->
      <IonList>
        <IonItem v-if="tasks.length === 0">
          <IonLabel color="medium">Aucune tâche à afficher.</IonLabel>
        </IonItem>

        <IonItem v-for="task in tasks" :key="task.id">
          <IonCheckbox
            slot="start"
            :checked="task.is_completed"
            @ionChange="handleToggleCompleted(task)"
          />
          <IonLabel>
            <h2
              :style="{
                textDecoration: task.is_completed ? 'line-through' : 'none',
                opacity: task.is_completed ? 0.65 : 1,
              }"
            >
              {{ task.title }}
            </h2>
            <p v-if="task.description">{{ task.description }}</p>
            <IonBadge
              v-if="task.category_name"
              :style="{
                backgroundColor: task.category_color || '#3880ff',
                marginTop: '4px',
              }"
            >
              {{ task.category_name }}
            </IonBadge>
          </IonLabel>
          <IonButton fill="clear" slot="end" @click="openEditModal(task)">
            <IonIcon slot="icon-only" :icon="createOutline" />
          </IonButton>
          <IonButton
            fill="clear"
            color="danger"
            slot="end"
            @click="handleDeleteTask(task.id)"
          >
            <IonIcon slot="icon-only" :icon="trashOutline" />
          </IonButton>
        </IonItem>
      </IonList>

      <!-- Modal d'édition -->
      <IonModal
        :is-open="editingTask !== null"
        @didDismiss="editingTask = null"
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>Modifier la tâche</IonTitle>
            <IonButtons slot="end">
              <IonButton @click="editingTask = null">Fermer</IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent class="ion-padding">
          <IonList>
            <IonItem>
              <IonInput
                label="Titre"
                label-placement="stacked"
                :value="editTitle"
                @ionInput="editTitle = String($event.detail.value ?? '')"
              />
            </IonItem>
            <IonItem>
              <IonTextarea
                label="Description"
                label-placement="stacked"
                :value="editDescription"
                @ionInput="editDescription = String($event.detail.value ?? '')"
              />
            </IonItem>
            <IonItem>
              <IonSelect
                label="Catégorie"
                label-placement="stacked"
                :value="editCategoryId"
                @ionChange="
                  editCategoryId =
                    $event.detail.value === '' || $event.detail.value == null
                      ? ''
                      : Number($event.detail.value)
                "
              >
                <IonSelectOption value="">Aucune</IonSelectOption>
                <IonSelectOption
                  v-for="cat in categories"
                  :key="cat.id"
                  :value="cat.id"
                >
                  {{ cat.name }}
                </IonSelectOption>
              </IonSelect>
            </IonItem>
          </IonList>

          <IonButton
            expand="block"
            :disabled="savingEdit"
            style="margin-top: 16px"
            @click="handleSaveEdit"
          >
            {{ savingEdit ? 'Enregistrement...' : 'Enregistrer' }}
          </IonButton>
        </IonContent>
      </IonModal>

      <IonToast
        :is-open="toastMsg !== null"
        :message="toastMsg ?? ''"
        :duration="2500"
        @didDismiss="toastMsg = null"
      />
    </IonContent>
  </IonPage>
</template>