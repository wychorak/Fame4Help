import { useNavigation, useRoute } from "@react-navigation/native";
import { useMutation } from "@tanstack/react-query";
import { ArrowLeft, CheckCircle2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { api } from "../services/api";

export function ApplyCampaignScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const campaign = route.params?.campaign;
  const [pitch, setPitch] = useState("I match the audience and can deliver a clean campaign with strong creator fit.");
  const [rate, setRate] = useState("1200");
  const [submitted, setSubmitted] = useState(false);
  const mutation = useMutation({
    mutationFn: () =>
      api(`/campaigns/${campaign.id}/apply`, {
        method: "POST",
        body: JSON.stringify({
          pitch,
          proposedRate: Number(rate),
          deliverables: ["1 reel", "3 story frames"]
        })
      }),
    onSettled: () => setSubmitted(true)
  });

  return (
    <Screen>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <ArrowLeft color="#101214" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>
      <Text style={styles.title}>Apply</Text>
      <Text style={styles.subtitle}>{campaign?.title}</Text>

      {submitted ? (
        <View style={styles.success}>
          <CheckCircle2 color="#8ACE00" size={34} />
          <Text style={styles.successTitle}>Application sent</Text>
          <Text style={styles.successText}>The campaign owner can now review your profile, compare your fit and start a private conversation.</Text>
          <PrimaryButton onPress={() => navigation.navigate("CampaignDetail", { campaign })}>Done</PrimaryButton>
        </View>
      ) : (
        <View style={styles.form}>
          <Text style={styles.label}>Pitch</Text>
          <TextInput value={pitch} onChangeText={setPitch} multiline style={styles.textarea} />
          <Text style={styles.label}>Proposed rate</Text>
          <TextInput value={rate} onChangeText={setRate} keyboardType="number-pad" style={styles.input} />
          <Text style={styles.label}>Deliverables</Text>
          <View style={styles.deliverable}><Text style={styles.deliverableText}>1 reel</Text></View>
          <View style={styles.deliverable}><Text style={styles.deliverableText}>3 story frames</Text></View>
          <PrimaryButton onPress={() => mutation.mutate()}>{mutation.isPending ? "Sending..." : "Submit application"}</PrimaryButton>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
  backText: { fontWeight: "700", color: "#101214" },
  title: { fontSize: 38, fontWeight: "800", color: "#101214" },
  subtitle: { marginTop: 6, fontSize: 16, lineHeight: 24, color: "#59606A" },
  form: { marginTop: 28, gap: 12 },
  label: { fontWeight: "800", color: "#101214" },
  textarea: { minHeight: 150, borderRadius: 28, backgroundColor: "#F4F6F8", padding: 18, fontSize: 16, textAlignVertical: "top" },
  input: { height: 56, borderRadius: 28, backgroundColor: "#F4F6F8", paddingHorizontal: 18, fontSize: 16 },
  deliverable: { borderRadius: 18, backgroundColor: "#DCFCE7", padding: 14 },
  deliverableText: { fontWeight: "700", color: "#101214" },
  success: { marginTop: 28, borderRadius: 32, backgroundColor: "#101214", padding: 24, gap: 16 },
  successTitle: { fontSize: 28, fontWeight: "800", color: "#FFFFFF" },
  successText: { fontSize: 16, lineHeight: 24, color: "#D4D4D8" }
});
