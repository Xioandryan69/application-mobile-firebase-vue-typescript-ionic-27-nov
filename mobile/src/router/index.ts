import { createRouter, createWebHistory } from '@ionic/vue-router';
import type {RouteLocationNormalized, RouteRecordRaw } from 'vue-router';
import type { User } from 'firebase/auth';
import HomePage from '../views/HomePage.vue';
import LoginPage from '../views/LoginPage.vue';
import { observeAuthState } from '../services/firebase/auth.service';

function  getCurrentUser(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsubscribe = observeAuthState((user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/login',
    name: 'Login',
    component: LoginPage,
    meta: { guestOnly: true },
  },
  {
    path: '/home',
    name: 'Home',
    component: HomePage,
    meta: { requiresAuth: true },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.beforeEach(async (to:RouteLocationNormalized) => {
  const user = await getCurrentUser();

  if (to.meta.requiresAuth && !user) {
    return '/login';
  }
  if (to.meta.guestOnly && user) {
    return '/home';
  }
  return true;
});

export default router;