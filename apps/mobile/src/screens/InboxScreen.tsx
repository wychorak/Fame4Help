import { Pressable, StyleSheet, Text, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useQuery } from "@tanstack/react-query";
import { Screen } from "../components/Screen";
import { api } from "../services/api";
import { useSessionStore } from "../store/session";

type Conversation = {
  id: string;
  participants: Array<{ folder: string; user?: { profile?: { username: string } | null } }>;
  messages: Array<{ body?: string | null; createdAt: string }>;
};

const demoConversations: Conversation[] = [
  { id: "demo-1", participants: [{ folder: "MAIN", user: { profile: { username: "lena.creator" } } }], messages: [{ body: "Can we do 2 reels and 3 stories?", createdAt: new Date().toISOString() }] },
  { id: "demo-2", participants: [{ folder: "NEW", user: { profile: { username: "nova.gadgets" } } }], messages: [{ body: "New application for your campaign.", createdAt: new Date().toISOString() }] },
  { id: "demo-3", participants: [{ folder: "SPAM", user: { profile: { username: "safety-hidden" } } }], messages: [{ body: "Hidden by safety filters.", createdAt: new Date().toISOString() }] }
];

export function InboxScreen() {
  const navigation = useNavigation<any>();
  const previewMode = useSessionStore((state) => state.previewMode);
  const { data, isError } = useQuery({
    queryKey: ["conversations"],
    queryFn: () => api<Conversation[]>("/conversations"),
    retry: 1
  });
  const conversations = data?.length ? data : previewMode ? demoConversations : [];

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
      {isError && previewMode ? <Text style={styles.status}>Showing local preview conversations.</Text> : null}
      {isError && !previewMode ? <Text style={styles.status}>Could not load conversations.</Text> : null}
      {!conversations.length ? <Text style={styles.status}>No conversations yet.</Text> : null}
      <View style={styles.list}>
        {conversations.map((item) => (
          <Pressable key={item.id} style={styles.card} onPress={() => navigation.navigate("Conversation", { conversationId: item.id, title: titleFor(item) })}>
            <Text style={styles.name}>{titleFor(item)}</Text>
            <Text style={styles.preview}>{item.messages[0]?.body ?? "No messages yet"}</Text>
            <Text style={styles.meta}>{item.participants[0]?.folder ?? "MAIN"}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function titleFor(conversation: Conversation) {
  return conversation.participants.find((participant) => participant.user?.profile?.username)?.user?.profile?.username ?? "Private conversation";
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
  status: {
    marginTop: 14,
    color: "#59606A",
    fontWeight: "600"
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
