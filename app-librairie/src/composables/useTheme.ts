import { ref, type Ref } from 'vue';

export type ThemeMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'librairie-theme';
const order: ThemeMode[] = ['system', 'light', 'dark'];

const mode = ref<ThemeMode>('system');

// "system" : aucun attribut, le CSS suit prefers-color-scheme.
// "light" / "dark" : data-theme sur <html> force le thème.
function apply(next: ThemeMode): void {
  const root = document.documentElement;
  if (next === 'system') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', next);
  }
}

export function initTheme(): void {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') {
      mode.value = saved;
    }
  } catch {
    // stockage indisponible : on reste sur "system"
  }
  apply(mode.value);
}

export function useTheme(): { mode: Ref<ThemeMode>; cycleTheme: () => void } {
  function cycleTheme(): void {
    mode.value = order[(order.indexOf(mode.value) + 1) % order.length];
    apply(mode.value);
    try {
      localStorage.setItem(STORAGE_KEY, mode.value);
    } catch {
      // le choix ne sera simplement pas mémorisé
    }
  }

  return { mode, cycleTheme };
}
