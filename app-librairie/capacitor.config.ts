import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.librairie.app',
  appName: 'Librairie',
  webDir: 'dist',
  plugins: {
    LocalNotifications: {
      // res/drawable/ic_stat_livre.xml : silhouette blanche exigée par Android
      smallIcon: 'ic_stat_livre',
      iconColor: '#1F5C4D',
    },
  },
};

export default config;
