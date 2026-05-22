import { useNavigation, useRoute } from "@react-navigation/native";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, Download, LifeBuoy, ShieldAlert, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { api } from "../services/api";
import { useSessionStore } from "../store/session";

const reportTypes = ["PROFILE", "CAMPAIGN", "MESSAGE", "USER"] as const;
const supportCategories = ["bug_report", "account_help", "report_user", "payment_issue", "contact_support"] as const;

export function SafetySupportScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const logout = useSessionStore((state) => state.logout);
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<(typeof supportCategories)[number]>("contact_support");
  const [subject, setSubject] = useState("Need help with Fame4Help");
  const [message, setMessage] = useState("");
  const [targetType, setTargetType] = useState<(typeof reportTypes)[number]>(route.params?.targetType ?? "USER");
  const [targetId, setTargetId] = useState(route.params?.targetId ?? "");
  const [reason, setReason] = useState("Safety concern");
  const [details, setDetails] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [status, setStatus] = useState<string | undefined>();

  const supportMutation = useMutation({
    mutationFn: () =>
      api("/support/tickets", {
        method: "POST",
        body: JSON.stringify({ email, category, subject, message })
      }),
    onSuccess: () => setStatus("Support ticket sent."),
    onError: (error) => setStatus(readError(error))
  });

  const reportMutation = useMutation({
    mutationFn: () =>
      api("/reports", {
        method: "POST",
        body: JSON.stringify({ targetType, targetId, reason, details })
      }),
    onSuccess: () => setStatus("Report submitted for moderation review."),
    onError: (error) => setStatus(readError(error))
  });

  const deleteMutation = useMutation({
    mutationFn: () => api("/auth/me", { method: "DELETE" }),
    onSuccess: () => {
      logout();
    },
    onError: (error) => setStatus(readError(error))
  });

  const exportMutation = useMutation({
    mutationFn: () => api<{ exportedAt: string }>("/auth/me/export"),
    onSuccess: (data) => setStatus(`Data export prepared at ${new Date(data.exportedAt).toLocaleString()}.`),
    onError: (error) => setStatus(readError(error))
  });

  return (
    <Screen>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <ArrowLeft color="#101214" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <Text style={styles.title}>Safety & Support</Text>
      <Text style={styles.subcopy}>Report abuse, contact support, or manage account safety.</Text>
      {status ? <Text style={styles.status}>{status}</Text> : null}

      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <LifeBuoy color="#8ACE00" />
          <Text style={styles.sectionTitle}>Contact support</Text>
        </View>
        <TextInput placeholder="Your email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" style={styles.input} />
        <View style={styles.wrap}>
          {supportCategories.map((item) => (
            <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.activeChip]}>
              <Text style={styles.chipText}>{item.replace("_", " ")}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput placeholder="Subject" value={subject} onChangeText={setSubject} style={styles.input} />
        <TextInput placeholder="Message" value={message} onChangeText={setMessage} multiline style={styles.textarea} />
        <PrimaryButton onPress={() => supportMutation.mutate()}>{supportMutation.isPending ? "Sending..." : "Send support request"}</PrimaryButton>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <ShieldAlert color="#8ACE00" />
          <Text style={styles.sectionTitle}>Report content</Text>
        </View>
        <View style={styles.wrap}>
          {reportTypes.map((item) => (
            <Pressable key={item} onPress={() => setTargetType(item)} style={[styles.chip, targetType === item && styles.activeChip]}>
              <Text style={styles.chipText}>{item}</Text>
            </Pressable>
          ))}
        </View>
        <TextInput placeholder="Target ID" value={targetId} onChangeText={setTargetId} autoCapitalize="none" style={styles.input} />
        <TextInput placeholder="Reason" value={reason} onChangeText={setReason} style={styles.input} />
        <TextInput placeholder="Details" value={details} onChangeText={setDetails} multiline style={styles.textarea} />
        <PrimaryButton onPress={() => reportMutation.mutate()}>{reportMutation.isPending ? "Submitting..." : "Submit report"}</PrimaryButton>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <Download color="#8ACE00" />
          <Text style={styles.sectionTitle}>Export data</Text>
        </View>
        <Text style={styles.warning}>Prepare a GDPR-style account export with your profile, campaigns, applications, reports and conversations.</Text>
        <PrimaryButton onPress={() => exportMutation.mutate()}>{exportMutation.isPending ? "Preparing..." : "Prepare my data export"}</PrimaryButton>
      </View>

      <View style={[styles.section, styles.dangerSection]}>
        <View style={styles.sectionTitleRow}>
          <Trash2 color="#E11D48" />
          <Text style={styles.sectionTitle}>Delete account</Text>
        </View>
        <Text style={styles.warning}>Type DELETE to confirm. This signs you out, revokes sessions and marks your account for deletion.</Text>
        <TextInput placeholder="DELETE" value={deleteConfirm} onChangeText={setDeleteConfirm} autoCapitalize="characters" style={styles.input} />
        <PrimaryButton disabled={deleteConfirm !== "DELETE"} onPress={() => deleteMutation.mutate()}>{deleteMutation.isPending ? "Deleting..." : "Delete my account"}</PrimaryButton>
      </View>
    </Screen>
  );
}

function readError(error: unknown) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
  backText: { fontWeight: "700", color: "#101214" },
  title: { fontSize: 36, fontWeight: "800", color: "#101214" },
  subcopy: { marginTop: 8, color: "#59606A", lineHeight: 22 },
  status: { marginTop: 14, color: "#59606A", fontWeight: "700" },
  section: { marginTop: 24, borderRadius: 28, backgroundColor: "#FFFFFF", padding: 20, gap: 12 },
  dangerSection: { backgroundColor: "#FFF1F2" },
  sectionTitleRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  sectionTitle: { fontSize: 20, fontWeight: "800", color: "#101214" },
  input: { height: 52, borderRadius: 22, backgroundColor: "#F4F6F8", paddingHorizontal: 16 },
  textarea: { minHeight: 104, borderRadius: 22, backgroundColor: "#F4F6F8", padding: 16, textAlignVertical: "top" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderRadius: 999, backgroundColor: "#F4F6F8", paddingHorizontal: 12, paddingVertical: 8 },
  activeChip: { backgroundColor: "#DCFCE7" },
  chipText: { fontWeight: "800", color: "#101214" },
  warning: { color: "#9F1239", fontWeight: "700", lineHeight: 22 }
});
