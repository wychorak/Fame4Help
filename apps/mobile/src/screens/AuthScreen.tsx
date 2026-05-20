import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { ArrowRight, Instagram, Sparkles } from "lucide-react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { AccountType } from "@fame4help/shared";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { useSessionStore } from "../store/session";

export function AuthScreen() {
  const setSession = useSessionStore((state) => state.setSession);

  const demoLogin = (accountType: AccountType) => {
    setSession({
      accessToken: "demo-access-token",
      refreshToken: "demo-refresh-token",
      accountType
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
          <Pressable onPress={() => demoLogin(AccountType.PublicFigure)} style={styles.roleCard}>
            <BlurView intensity={35} tint="light" style={styles.blurCard}>
              <Text style={styles.roleTitle}>Public Figure</Text>
              <Text style={styles.roleText}>Browse campaigns, apply and grow collaborations.</Text>
              <ArrowRight color="#101214" />
            </BlurView>
          </Pressable>
          <Pressable onPress={() => demoLogin(AccountType.NeedCreator)} style={[styles.roleCard, styles.darkRole]}>
            <View style={styles.darkRoleInner}>
              <Text style={[styles.roleTitle, styles.whiteText]}>Need a Creator</Text>
              <Text style={styles.darkRoleText}>Post offers and compare creator profiles.</Text>
              <ArrowRight color="#8ACE00" />
            </View>
          </Pressable>
        </View>

        <View style={styles.form}>
          <TextInput placeholder="Email" style={styles.input} keyboardType="email-address" />
          <TextInput placeholder="Password" style={[styles.input, styles.lastInput]} secureTextEntry />
          <PrimaryButton onPress={() => demoLogin(AccountType.PublicFigure)}>Continue</PrimaryButton>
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
  blurCard: {
    minHeight: 160,
    justifyContent: "space-between",
    padding: 20
  },
  darkRole: {
    backgroundColor: "#101214"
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
