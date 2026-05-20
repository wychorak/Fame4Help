import { ImagePlus } from "lucide-react-native";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";

export function CreateCampaignScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Create offer</Text>
      <Text style={styles.subcopy}>Post a polished collaboration brief for creators.</Text>
      <View style={styles.form}>
        <TextInput placeholder="Campaign title" style={styles.input} />
        <TextInput
          placeholder="Description, max 200 chars"
          multiline
          style={styles.textarea}
        />
        <View style={styles.upload}>
          <ImagePlus color="#59606A" />
          <Text style={styles.uploadText}>Add campaign images</Text>
        </View>
        <View style={styles.toggleRow}>
          <View style={styles.toggle}>
            <Text style={styles.toggleTitle}>Barter</Text>
            <Text style={styles.toggleText}>Gift, access or exchange.</Text>
          </View>
          <View style={[styles.toggle, styles.activeToggle]}>
            <Text style={styles.toggleTitle}>Paid</Text>
            <Text style={styles.toggleText}>Budget visible to creators.</Text>
          </View>
        </View>
        <PrimaryButton>Publish campaign</PrimaryButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 38,
    fontWeight: "800",
    color: "#101214"
  },
  subcopy: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 24,
    color: "#59606A"
  },
  form: {
    marginTop: 32,
    gap: 16
  },
  input: {
    height: 56,
    borderRadius: 28,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 20,
    fontSize: 16
  },
  textarea: {
    minHeight: 128,
    borderRadius: 28,
    backgroundColor: "#F4F6F8",
    padding: 20,
    fontSize: 16,
    textAlignVertical: "top"
  },
  upload: {
    height: 112,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#CBD5E1"
  },
  uploadText: {
    marginTop: 8,
    color: "#59606A"
  },
  toggleRow: {
    flexDirection: "row",
    gap: 12
  },
  toggle: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: "#F4F6F8",
    padding: 16
  },
  activeToggle: {
    backgroundColor: "#DCFCE7"
  },
  toggleTitle: {
    fontWeight: "700",
    color: "#101214"
  },
  toggleText: {
    marginTop: 4,
    fontSize: 12,
    color: "#59606A"
  }
});
