import { ref, onUnmounted } from 'vue';
import type { User } from 'firebase/auth';
import { authService } from '../services/auth.service';

const user = ref<User | null>(authService.getCurrentUser());
const loading = ref<boolean>(true);

let initialized = false;

function initAuthListener() {
  if (initialized) return;
  initialized = true;

  const unsubscribe = authService.onAuthStateChanged((currentUser) => {
    user.value = currentUser;
    loading.value = false;
  });

  onUnmounted(() => {
    // Gardé actif au niveau global de l'application
    void unsubscribe;
  });
}

export function useAuth() {
  initAuthListener();

  const login = async (email: string, password: string) => {
    await authService.login(email, password);
  };

  const register = async (email: string, password: string) => {
    await authService.register(email, password);
  };

  const logout = async () => {
    await authService.logout();
  };

  return {
    user,
    loading,
    login,
    register,
    logout,
  };
}