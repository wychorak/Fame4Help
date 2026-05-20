import { StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";

const conversations = [
  { name: "Lena Studio", preview: "Can we do 2 reels and 3 stories?", folder: "Main" },
  { name: "Nova Gadgets", preview: "New application for your campaign.", folder: "New" },
  { name: "Suspicious account", preview: "Hidden by safety filters.", folder: "Spam" }
];

export function InboxScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Messages</Text>
      <View style={styles.folderRow}>
        {["Main", "New", "Spam"].map((folder) => (
          <View key={folder} style={styles.folder}>
            <Text style={styles.folderText}>{folder}</Text>
          </View>
        ))}
      </View>
      <View style={styles.list}>
        {conversations.map((item) => (
          <View key={item.name} style={styles.card}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.preview}>{item.preview}</Text>
            <Text style={styles.meta}>{item.folder}</Text>
          </View>
        ))}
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
  folderRow: {
    marginTop: 24,
    flexDirection: "row",
    gap: 8
  },
  folder: {
    borderRadius: 999,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 20,
    paddingVertical: 12
  },
  folderText: {
    fontWeight: "700",
    color: "#101214"
  },
  list: {
    marginTop: 24,
    gap: 12
  },
  card: {
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    padding: 20
  },
  name: {
    fontSize: 18,
    fontWeight: "700",
    color: "#101214"
  },
  preview: {
    marginTop: 4,
    color: "#59606A"
  },
  meta: {
    marginTop: 12,
    fontSize: 12,
    fontWeight: "700",
    color: "#8ACE00"
  }
});
