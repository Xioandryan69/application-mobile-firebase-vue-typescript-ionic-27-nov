import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';

import LivresPage from '../views/LivresPage.vue';
import LoginPage from '../views/LoginPage.vue';

import { useAuth } from '@/composables/useAuth';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/livres',
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
  },
  {
    path: '/livres',
    name: 'Livres',
    component: LivresPage,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Garde de navigation : exécutée avant chaque changement de page
router.beforeEach(async (to) => {
  const { user, authReady } = useAuth();
  await authReady;

  if (to.meta.requiresAuth && !user.value) {
    return '/login';
  }
  if (to.path === '/login' && user.value) {
    return '/livres';
  }
});

export default router;
