import { defineCustomElements } from '@ionic/pwa-elements/loader';
import { IonicVue } from '@ionic/vue';
import { createApp } from 'vue';

import App from './App.vue';
import { initTheme } from './composables/useTheme';
import router from './router';

/* Core CSS required for Ionic components to work properly */
import '@ionic/vue/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/vue/css/normalize.css';
import '@ionic/vue/css/structure.css';
import '@ionic/vue/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/vue/css/padding.css';
import '@ionic/vue/css/float-elements.css';
import '@ionic/vue/css/text-alignment.css';
import '@ionic/vue/css/text-transformation.css';
import '@ionic/vue/css/flex-utils.css';
import '@ionic/vue/css/display.css';

/* Polices embarquées dans l'appli (pas de chargement réseau) */
import '@fontsource-variable/literata/opsz.css';
import '@fontsource-variable/instrument-sans';

/* Thème : couleurs clair/sombre (générées) puis styles globaux */
import './theme/variables.css';
import './theme/app.css';

initTheme();

// Sur navigateur uniquement : fenêtre d'appareil photo du plugin Camera (inutile sur Android)
defineCustomElements(window);

const app = createApp(App).use(IonicVue).use(router);

router.isReady().then(() => {
  app.mount('#app');
});
