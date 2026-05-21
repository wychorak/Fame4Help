import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Application from "expo-application";
import Constants from "expo-constants";
import * as Device from "expo-device";
import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from "firebase/app";
import {
  collection,
  doc,
  getFirestore,
  serverTimestamp,
  setDoc,
  addDoc,
  type Firestore
} from "firebase/firestore";
import { AccountType } from "@fame4help/shared";

const INSTALLATION_ID_KEY = "fame4help.firebase.installationId";

type FirebaseExtraConfig = FirebaseOptions & {
  projectId?: string;
};

type FirebaseSyncInput = {
  userId?: string | undefined;
  accountType?: AccountType | undefined;
  pushToken?: string | undefined;
};

const firebaseConfig = (Constants.expoConfig?.extra?.firebase ?? {}) as FirebaseExtraConfig;

function hasFirebaseConfig(config: FirebaseExtraConfig) {
  return Boolean(config.apiKey && config.appId && config.projectId && config.messagingSenderId);
}

function createFirebaseApp(): FirebaseApp | undefined {
  if (!hasFirebaseConfig(firebaseConfig)) {
    return undefined;
  }

  return getApps()[0] ?? initializeApp(firebaseConfig);
}

const firebaseApp = createFirebaseApp();
export const firebaseDb: Firestore | undefined = firebaseApp ? getFirestore(firebaseApp) : undefined;

export function isFirebaseReady() {
  return Boolean(firebaseDb);
}

export async function syncFirebaseInstallation(input: FirebaseSyncInput) {
  if (!firebaseDb) {
    return { skipped: true };
  }

  const installationId = await getInstallationId();
  await setDoc(
    doc(firebaseDb, "app_installations", installationId),
    {
      installationId,
      userId: input.userId ?? null,
      accountType: input.accountType ?? null,
      pushToken: input.pushToken ?? null,
      appVersion: Application.nativeApplicationVersion ?? null,
      buildVersion: Application.nativeBuildVersion ?? null,
      platform: Device.osName ?? "unknown",
      deviceName: Device.deviceName ?? null,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  return { skipped: false, installationId };
}

export async function logFirebaseAppEvent(name: string, properties: Record<string, string | number | boolean | null> = {}) {
  if (!firebaseDb) {
    return { skipped: true };
  }

  await addDoc(collection(firebaseDb, "app_events"), {
    name,
    properties,
    createdAt: serverTimestamp()
  });

  return { skipped: false };
}

async function getInstallationId() {
  const existing = await AsyncStorage.getItem(INSTALLATION_ID_KEY);
  if (existing) {
    return existing;
  }

  const generated = `install_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`;
  await AsyncStorage.setItem(INSTALLATION_ID_KEY, generated);
  return generated;
}
