import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.pertarungankucing.game',
  appName: 'Pertarungan Kucing',
  webDir: 'dist',
  android: {
    backgroundColor: '#12101c',
    allowMixedContent: true,
  },
  server: {
    androidScheme: 'https',
  },
};

export default config;
