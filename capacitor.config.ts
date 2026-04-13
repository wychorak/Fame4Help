import { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  // Must match Firebase Console iOS app Bundle ID and GoogleService-Info.plist
  appId: "com.fame4help.com",
  appName: "Fame4Help",
  webDir: "dist/public",
  server: {
    // W trybie dev wskazuj na lokalny serwer
    // W produkcji usuń tę sekcję - appka będzie używać bundled assets
    // url: "http://192.168.x.x:5001",
    // cleartext: true,
  },
  ios: {
    contentInset: "automatic",
    backgroundColor: "#ffffff",
    preferredContentMode: "mobile",
    scrollEnabled: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#8ACE00",
      showSpinner: false,
    },
  },
};

export default config;
