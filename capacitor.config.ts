import type { CapacitorConfig } from '@capacitor/cli';

// Identifiant de l'app : à reporter tel quel dans le portail Apple Developer (App ID)
// et dans App Store Connect. Modifiable tant que l'app n'est pas créée chez Apple.
const config: CapacitorConfig = {
  appId: 'com.moodboxapp.app',
  appName: 'Mood Box',
  webDir: 'dist-app', // npm run build:app ; dist/ est le site, avec la vitrine en page d'accueil
  backgroundColor: '#131116',
  ios: {
    contentInset: 'never',
    backgroundColor: '#131116',
    preferredContentMode: 'mobile',
  },
  android: {
    backgroundColor: '#131116',
  },
  plugins: {
    SplashScreen: {
      // La page le retire dès que l'animation de lancement est prête (src/ui/launch.ts) ; 3 s au pire.
      launchShowDuration: 3000,
      launchAutoHide: true,
      backgroundColor: '#131116',
      showSpinner: false,
    },
    StatusBar: {
      overlaysWebView: true,
      style: 'DARK',
    },
  },
};

export default config;
