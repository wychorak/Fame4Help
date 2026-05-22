import { useNavigation } from "@react-navigation/native";
import { ArrowLeft, FileText } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";

const legalPages = [
  {
    key: "privacy",
    title: "Privacy Policy",
    body:
      "Fame4Help collects account, profile, campaign, messaging, support, safety and analytics data needed to run the creator marketplace. We use Firebase for mobile infrastructure signals such as crash reporting, analytics, push delivery and app integrity. Marketplace data stays in the Fame4Help API and PostgreSQL. Users can request export or deletion from Safety & Support."
  },
  {
    key: "terms",
    title: "Terms of Service",
    body:
      "Users must provide accurate account information, respect campaign terms, avoid fraud, scams, harassment and impersonation, and comply with platform and local advertising rules. Fame4Help may limit, remove or suspend accounts that abuse the marketplace or create safety risk."
  },
  {
    key: "community",
    title: "Community Guidelines",
    body:
      "Profiles, campaigns and messages must be lawful, respectful and safe. Hate, threats, sexual exploitation, illegal goods, spam, misleading engagement claims and payment scams are not allowed. Users can report profiles, campaigns and messages from the app."
  },
  {
    key: "moderation",
    title: "Content Moderation",
    body:
      "Reports enter a moderation queue for review. Admin actions include notes, content removal, shadow ban, suspension and restoration. Blocking and muting are available for conversations. Suspicious accounts can be routed to spam and hidden from notifications."
  },
  {
    key: "gdpr",
    title: "GDPR & Account Rights",
    body:
      "Users can export account data, delete accounts, contact support and request correction of inaccurate data. Deleted accounts are revoked, anonymized and marked for deletion while retained safety records are limited to fraud prevention, legal compliance and moderation audit needs."
  }
] as const;

export function LegalScreen() {
  const navigation = useNavigation<any>();
  const [selectedKey, setSelectedKey] = useState<(typeof legalPages)[number]["key"]>("privacy");
  const selected = legalPages.find((page) => page.key === selectedKey) ?? legalPages[0];

  return (
    <Screen>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <ArrowLeft color="#101214" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <View style={styles.header}>
        <FileText color="#8ACE00" />
        <Text style={styles.title}>Legal</Text>
      </View>
      <Text style={styles.subcopy}>App Store-ready safety, privacy and community policies.</Text>

      <View style={styles.wrap}>
        {legalPages.map((page) => (
          <Pressable key={page.key} onPress={() => setSelectedKey(page.key)} style={[styles.chip, selectedKey === page.key && styles.activeChip]}>
            <Text style={styles.chipText}>{page.title}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{selected.title}</Text>
        <Text style={styles.body}>{selected.body}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
  backText: { fontWeight: "700", color: "#101214" },
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontSize: 36, fontWeight: "800", color: "#101214" },
  subcopy: { marginTop: 8, color: "#59606A", lineHeight: 22 },
  wrap: { marginTop: 24, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderRadius: 999, backgroundColor: "#F4F6F8", paddingHorizontal: 12, paddingVertical: 8 },
  activeChip: { backgroundColor: "#DCFCE7" },
  chipText: { fontWeight: "800", color: "#101214" },
  card: { marginTop: 24, borderRadius: 28, backgroundColor: "#FFFFFF", padding: 20 },
  cardTitle: { fontSize: 22, fontWeight: "800", color: "#101214" },
  body: { marginTop: 12, color: "#59606A", fontSize: 16, lineHeight: 25 }
});
