import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import TasksView from '../views/TasksView.vue';
import CategoriesView from '../views/CategoriesView.vue';
import HistoryView from '../views/HistoryView.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/tasks',
  },
  {
    path: '/tasks',
    component: TasksView,
  },
  {
    path: '/categories',
    component: CategoriesView,
  },
  {
    path: '/history',
    component: HistoryView,
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;