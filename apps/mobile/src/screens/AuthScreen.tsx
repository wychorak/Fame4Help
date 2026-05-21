import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { ArrowRight, Instagram, Sparkles } from "lucide-react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { AccountType } from "@fame4help/shared";
import { useState } from "react";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { useSessionStore } from "../store/session";
import { api } from "../services/api";

export function AuthScreen() {
  const setSession = useSessionStore((state) => state.setSession);
  const [accountType, setAccountType] = useState<AccountType>(AccountType.PublicFigure);
  const [email, setEmail] = useState("creator@fame4help.com");
  const [password, setPassword] = useState("Fame4HelpDemo123!");
  const [mode, setMode] = useState<"login" | "register">("login");
  const [status, setStatus] = useState<string | undefined>();

  const submit = async () => {
    setStatus(undefined);
    try {
      const session = await api<{ accessToken: string; refreshToken: string; accountType: AccountType }>(
        mode === "login" ? "/auth/login" : "/auth/register",
        {
          method: "POST",
          body: JSON.stringify(mode === "login" ? { email, password } : { email, password, accountType })
        }
      );
      setSession(session);
    } catch (error) {
      setStatus("API unavailable or account not ready. Using local preview session.");
      setSession({
        accessToken: "demo-access-token",
        refreshToken: "demo-refresh-token",
        accountType
      });
    }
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
              setEmail("creator@fame4help.com");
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
              setEmail("brand@fame4help.com");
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
          </View>
          <TextInput placeholder="Email" value={email} onChangeText={setEmail} style={styles.input} keyboardType="email-address" autoCapitalize="none" />
          <TextInput placeholder="Password" value={password} onChangeText={setPassword} style={[styles.input, styles.lastInput]} secureTextEntry />
          {status ? <Text style={styles.status}>{status}</Text> : null}
          <PrimaryButton onPress={submit}>Continue</PrimaryButton>
          <View style={styles.oauthRow}>
            <Text style={styles.oauthText}>Google</Text>
            <View style={styles.oauthItem}>
              <Instagram size={16} color="#59606A" />
              <Text style={[styles.oauthText, styles.oauthIconText]}>Instagram</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </Screen>
  );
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
  }
});
