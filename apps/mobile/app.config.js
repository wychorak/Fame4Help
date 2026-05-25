const fs = require("node:fs");
const path = require("node:path");

const appJson = require("./app.json");

function readFirebaseIosPlist() {
  const plistPath = path.join(__dirname, "GoogleService-Info.plist");
  if (!fs.existsSync(plistPath)) {
    return {};
  }

  const plist = fs.readFileSync(plistPath, "utf8");
  const readValue = (key) => {
    const match = plist.match(new RegExp(`<key>${key}</key>\\s*<string>([^<]+)</string>`));
    return match?.[1];
  };

  return {
    apiKey: readValue("API_KEY"),
    appId: readValue("GOOGLE_APP_ID"),
    projectId: readValue("PROJECT_ID"),
    messagingSenderId: readValue("GCM_SENDER_ID"),
    storageBucket: readValue("STORAGE_BUCKET")
  };
}

const firebaseFromPlist = readFirebaseIosPlist();
const easProjectId = process.env.EAS_PROJECT_ID ?? appJson.expo.extra.eas?.projectId;

function hasModule(name) {
  try {
    require.resolve(name);
    return true;
  } catch {
    return false;
  }
}

module.exports = ({ config }) => ({
  ...appJson.expo,
  ...config,
  ios: {
    ...appJson.expo.ios,
    ...config.ios,
    usesAppleSignIn: true,
    infoPlist: {
      ...appJson.expo.ios.infoPlist,
      ...config.ios?.infoPlist,
      ITSAppUsesNonExemptEncryption: false,
      NSPhotoLibraryAddUsageDescription: "Fame4Help saves edited campaign and profile images only when you choose to export them."
    }
  },
  plugins: [
    ...new Set([
      ...appJson.expo.plugins,
      ...(config.plugins ?? []),
      ...(hasModule("expo-apple-authentication") ? ["expo-apple-authentication"] : [])
    ])
  ],
  extra: {
    ...appJson.expo.extra,
    ...config.extra,
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? appJson.expo.extra.apiUrl,
    enablePreviewMode: process.env.EXPO_PUBLIC_ENABLE_PREVIEW_MODE === "true",
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ?? appJson.expo.extra.googleWebClientId,
    googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID ?? appJson.expo.extra.googleIosClientId,
    instagramClientId: process.env.EXPO_PUBLIC_INSTAGRAM_CLIENT_ID ?? appJson.expo.extra.instagramClientId,
    firebase: {
      apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? firebaseFromPlist.apiKey,
      appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? firebaseFromPlist.appId ?? appJson.expo.extra.firebaseAppleAppId,
      projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? firebaseFromPlist.projectId,
      messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? firebaseFromPlist.messagingSenderId,
      storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? firebaseFromPlist.storageBucket
    },
    legal: {
      privacyUrl: process.env.EXPO_PUBLIC_PRIVACY_URL ?? "https://fame4help.com/privacy",
      termsUrl: process.env.EXPO_PUBLIC_TERMS_URL ?? "https://fame4help.com/terms"
    },
    ...(easProjectId ? { eas: { projectId: easProjectId } } : {})
  }
});
