import type { CapacitorConfig } from '@capacitor/cli';

// Identifiant de l'app : à reporter tel quel dans le portail Apple Developer (App ID)
// et dans App Store Connect. Modifiable tant que l'app n'est pas créée chez Apple.
const config: CapacitorConfig = {
  appId: 'com.clementjunes.moodbox',
  appName: 'Mood Box',
  webDir: 'dist',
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
      launchShowDuration: 600,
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
