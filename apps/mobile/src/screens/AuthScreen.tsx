import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import * as Google from "expo-auth-session/providers/google";
import Constants from "expo-constants";
import * as WebBrowser from "expo-web-browser";
import { useNavigation } from "@react-navigation/native";
import { ArrowRight, Chrome, Instagram, KeyRound, Sparkles } from "lucide-react-native";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { AccountType } from "@fame4help/shared";
import { useEffect, useState } from "react";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { useSessionStore } from "../store/session";
import { api } from "../services/api";

WebBrowser.maybeCompleteAuthSession();

type AuthSession = {
  accessToken: string;
  refreshToken: string;
  accountType: AccountType;
  userId?: string;
};

const previewEnabled = Boolean(Constants.expoConfig?.extra?.enablePreviewMode) && __DEV__;

export function AuthScreen() {
  const navigation = useNavigation<any>();
  const setSession = useSessionStore((state) => state.setSession);
  const [accountType, setAccountType] = useState<AccountType>(AccountType.PublicFigure);
  const [email, setEmail] = useState(previewEnabled ? "creator@fame4help.com" : "");
  const [password, setPassword] = useState(previewEnabled ? "Fame4HelpDemo123!" : "");
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [status, setStatus] = useState<string | undefined>();
  const googleWebClientId = Constants.expoConfig?.extra?.googleWebClientId as string | undefined;
  const googleIosClientId = Constants.expoConfig?.extra?.googleIosClientId as string | undefined;
  const instagramClientId = Constants.expoConfig?.extra?.instagramClientId as string | undefined;
  const googleEnabled = Boolean(googleWebClientId || googleIosClientId);
  const instagramEnabled = Boolean(instagramClientId);
  const safeGoogleWebClientId = googleWebClientId || "preview-disabled.apps.googleusercontent.com";
  const [googleRequest, googleResponse, promptGoogle] = Google.useIdTokenAuthRequest({
    webClientId: safeGoogleWebClientId,
    ...(googleIosClientId ? { iosClientId: googleIosClientId } : {}),
    selectAccount: true
  });

  useEffect(() => {
    if (googleResponse?.type !== "success") {
      return;
    }

    const idToken = googleResponse.params.id_token;
    if (!idToken) {
      setStatus("Google did not return an ID token.");
      return;
    }

    void completeGoogleLogin(idToken);
  }, [googleResponse]);

  const submit = async () => {
    setStatus(undefined);
    if (mode === "forgot") {
      await forgotPassword();
      return;
    }
    try {
      const session = await api<AuthSession>(
        mode === "login" ? "/auth/login" : "/auth/register",
        {
          method: "POST",
          body: JSON.stringify(mode === "login" ? { email, password } : { email, password, accountType })
        }
      );
      setSession(session);
    } catch (error) {
      setStatus(readError(error));
    }
  };

  const forgotPassword = async () => {
    try {
      await api("/auth/forgot-password", {
        method: "POST",
        body: JSON.stringify({ email })
      });
      setStatus("If this email exists, password reset instructions will be sent.");
    } catch (error) {
      setStatus(readError(error));
    }
  };

  const completeGoogleLogin = async (idToken: string) => {
    setStatus("Signing in with Google...");
    try {
      const session = await api<AuthSession>("/auth/oauth/google", {
        method: "POST",
        body: JSON.stringify({ idToken, accountType })
      });
      setSession(session);
    } catch (error) {
      setStatus(readError(error));
    }
  };

  const completeAppleLogin = async (identityToken: string, appleEmail?: string, fullName?: string) => {
    setStatus("Signing in with Apple...");
    try {
      const session = await api<AuthSession>("/auth/oauth/apple", {
        method: "POST",
        body: JSON.stringify({ identityToken, email: appleEmail, fullName, accountType })
      });
      setSession(session);
    } catch (error) {
      setStatus(readError(error));
    }
  };

  const startGoogleLogin = async () => {
    if (!googleEnabled) {
      setStatus("Google login needs EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID or EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID.");
      return;
    }

    setStatus(undefined);
    await promptGoogle();
  };

  const startAppleLogin = async () => {
    if (Platform.OS !== "ios") {
      setStatus("Apple Sign-In is available in the iOS build.");
      return;
    }

    try {
      const appleAuth = await importOptionalAppleAuth();
      if (!appleAuth) {
        setStatus("Install expo-apple-authentication before the App Store build.");
        return;
      }

      const available = await appleAuth.isAvailableAsync();
      if (!available) {
        setStatus("Apple Sign-In is not available on this device.");
        return;
      }

      const credential = await appleAuth.signInAsync({
        requestedScopes: [appleAuth.AppleAuthenticationScope.EMAIL, appleAuth.AppleAuthenticationScope.FULL_NAME]
      });

      if (!credential.identityToken) {
        setStatus("Apple did not return an identity token.");
        return;
      }

      const fullName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(" ");
      await completeAppleLogin(credential.identityToken, credential.email ?? undefined, fullName || undefined);
    } catch (error) {
      setStatus(readError(error));
    }
  };

  const startPreview = () => {
    setStatus("Local preview session only. API auth was not used.");
    setSession({
      accessToken: "demo-access-token",
      refreshToken: "demo-refresh-token",
      accountType,
      previewMode: true
    });
  };

  return (
    <Screen scroll={false}>
      <LinearGradient colors={["#FFFFFF", "#F6F9F1", "#EAF7D7"]} style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.brand}>Fame4Help</Text>
          <View style={styles.iconBubble}>
            <Sparkles color="#8ACE00" />
          </View>
        </View>

        <Text style={styles.hero}>
          Promote better. Collaborate smarter.
        </Text>
        <Text style={styles.subcopy}>
          Premium marketplace for creators, public figures, brands and startups.
        </Text>

        <View style={styles.roleRow}>
          <Pressable
            onPress={() => {
              setAccountType(AccountType.PublicFigure);
              if (previewEnabled) setEmail("creator@fame4help.com");
            }}
            style={[styles.roleCard, accountType === AccountType.PublicFigure && styles.selectedRole]}
          >
            <BlurView intensity={35} tint="light" style={styles.blurCard}>
              <Text style={styles.roleTitle}>Public Figure</Text>
              <Text style={styles.roleText}>Browse campaigns, apply and grow collaborations.</Text>
              <ArrowRight color="#101214" />
            </BlurView>
          </Pressable>
          <Pressable
            onPress={() => {
              setAccountType(AccountType.NeedCreator);
              if (previewEnabled) setEmail("brand@fame4help.com");
            }}
            style={[styles.roleCard, styles.darkRole, accountType === AccountType.NeedCreator && styles.selectedDarkRole]}
          >
            <View style={styles.darkRoleInner}>
              <Text style={[styles.roleTitle, styles.whiteText]}>Need a Creator</Text>
              <Text style={styles.darkRoleText}>Post offers and compare creator profiles.</Text>
              <ArrowRight color="#8ACE00" />
            </View>
          </Pressable>
        </View>

        <View style={styles.form}>
          <View style={styles.modeRow}>
            <Pressable onPress={() => setMode("login")} style={[styles.modeButton, mode === "login" && styles.activeMode]}>
              <Text style={styles.modeText}>Login</Text>
            </Pressable>
            <Pressable onPress={() => setMode("register")} style={[styles.modeButton, mode === "register" && styles.activeMode]}>
              <Text style={styles.modeText}>Register</Text>
            </Pressable>
            <Pressable onPress={() => setMode("forgot")} style={[styles.modeButton, mode === "forgot" && styles.activeMode]}>
              <Text style={styles.modeText}>Reset</Text>
            </Pressable>
          </View>
          <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" autoCapitalize="none" />
          {mode === "forgot" ? null : <TextInput placeholder="Password" value={password} onChangeText={setPassword} style={[styles.input, styles.lastInput]} secureTextEntry />}
          {status ? <Text style={styles.status}>{status}</Text> : null}
          <PrimaryButton onPress={submit}>{mode === "forgot" ? "Send reset instructions" : "Continue"}</PrimaryButton>
          <View style={styles.oauthRow}>
            <Pressable onPress={startAppleLogin} style={styles.oauthItem}>
              <KeyRound size={16} color="#59606A" />
              <Text style={[styles.oauthText, styles.oauthIconText]}>Apple</Text>
            </Pressable>
            <Pressable onPress={startGoogleLogin} disabled={!googleRequest && googleEnabled} style={styles.oauthItem}>
              <Chrome size={16} color="#59606A" />
              <Text style={[styles.oauthText, styles.oauthIconText]}>Google</Text>
            </Pressable>
            {instagramEnabled ? (
              <View style={styles.oauthItem}>
                <Instagram size={16} color="#59606A" />
                <Text style={[styles.oauthText, styles.oauthIconText]}>Instagram</Text>
              </View>
            ) : null}
          </View>
          {previewEnabled ? (
            <Pressable onPress={startPreview} style={styles.previewButton}>
              <Text style={styles.previewText}>Open local preview</Text>
            </Pressable>
          ) : null}
          <Pressable onPress={() => navigation.navigate("Legal")} style={styles.legalButton}>
            <Text style={styles.legalText}>Terms, Privacy & Community Guidelines</Text>
          </Pressable>
        </View>
      </LinearGradient>
    </Screen>
  );
}

type OptionalAppleAuth = {
  AppleAuthenticationScope: { EMAIL: unknown; FULL_NAME: unknown };
  isAvailableAsync: () => Promise<boolean>;
  signInAsync: (options: { requestedScopes: unknown[] }) => Promise<{
    identityToken: string | null;
    email: string | null;
    fullName?: { givenName?: string | null; familyName?: string | null } | null;
  }>;
};

async function importOptionalAppleAuth(): Promise<OptionalAppleAuth | undefined> {
  try {
    const dynamicImport = new Function("specifier", "return import(specifier)") as (specifier: string) => Promise<OptionalAppleAuth>;
    return await dynamicImport("expo-apple-authentication");
  } catch {
    return undefined;
  }
}

function readError(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 64,
    paddingBottom: 32
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  brand: {
    fontSize: 30,
    fontWeight: "700",
    color: "#101214"
  },
  iconBubble: {
    borderRadius: 999,
    backgroundColor: "rgba(255,255,255,0.8)",
    padding: 12
  },
  hero: {
    marginTop: 32,
    fontSize: 46,
    lineHeight: 54,
    fontWeight: "800",
    color: "#101214"
  },
  subcopy: {
    marginTop: 16,
    fontSize: 18,
    lineHeight: 28,
    color: "#59606A"
  },
  roleRow: {
    marginTop: 40,
    flexDirection: "row",
    gap: 12
  },
  roleCard: {
    flex: 1,
    minHeight: 160,
    overflow: "hidden",
    borderRadius: 28
  },
  selectedRole: {
    borderWidth: 2,
    borderColor: "#8ACE00"
  },
  blurCard: {
    minHeight: 160,
    justifyContent: "space-between",
    padding: 20
  },
  darkRole: {
    backgroundColor: "#101214"
  },
  selectedDarkRole: {
    borderWidth: 2,
    borderColor: "#8ACE00"
  },
  darkRoleInner: {
    minHeight: 160,
    justifyContent: "space-between",
    padding: 20
  },
  roleTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#101214"
  },
  roleText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: "#59606A"
  },
  whiteText: {
    color: "#FFFFFF"
  },
  darkRoleText: {
    marginTop: 8,
    fontSize: 14,
    lineHeight: 20,
    color: "#D4D4D8"
  },
  form: {
    marginTop: "auto",
    borderRadius: 30,
    backgroundColor: "#FFFFFF",
    padding: 20
  },
  modeRow: {
    marginBottom: 12,
    flexDirection: "row",
    gap: 8
  },
  modeButton: {
    flex: 1,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 21,
    backgroundColor: "#F4F6F8"
  },
  activeMode: {
    backgroundColor: "#DCFCE7"
  },
  modeText: {
    fontWeight: "800",
    color: "#101214"
  },
  input: {
    marginBottom: 12,
    height: 48,
    borderRadius: 16,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 16
  },
  lastInput: {
    marginBottom: 16
  },
  status: {
    marginBottom: 12,
    color: "#59606A",
    fontWeight: "600"
  },
  oauthRow: {
    marginTop: 16,
    flexDirection: "row",
    justifyContent: "center",
    gap: 20
  },
  oauthItem: {
    flexDirection: "row",
    alignItems: "center"
  },
  oauthText: {
    fontWeight: "600",
    color: "#59606A"
  },
  oauthIconText: {
    marginLeft: 4
  },
  previewButton: {
    marginTop: 14,
    alignItems: "center"
  },
  previewText: {
    color: "#8ACE00",
    fontWeight: "800"
  },
  legalButton: {
    marginTop: 12,
    alignItems: "center"
  },
  legalText: {
    color: "#71717A",
    fontSize: 12,
    fontWeight: "700"
  }
});
