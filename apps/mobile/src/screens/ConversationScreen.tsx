import { useNavigation, useRoute } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, ImagePlus, Send } from "lucide-react-native";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Screen } from "../components/Screen";
import { api } from "../services/api";
import { useSessionStore } from "../store/session";

const messages = [
  { id: "1", mine: false, body: "Hey, thanks for applying. Your profile looks like a strong fit." },
  { id: "2", mine: true, body: "Happy to collaborate. I can deliver the reel and story set this week." },
  { id: "3", mine: false, body: "Great. Let's confirm the final deliverables and usage rights." }
];

export function ConversationScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const title = route.params?.title ?? "Private chat";
  const conversationId = route.params?.conversationId as string | undefined;
  const previewMode = useSessionStore((state) => state.previewMode);
  const userId = useSessionStore((state) => state.userId);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<string | undefined>();
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["conversation-messages", conversationId],
    queryFn: () => api<Array<{ id: string; body?: string | null; senderId: string }>>(`/conversations/${conversationId}/messages`),
    enabled: Boolean(conversationId && !conversationId.startsWith("demo-")),
    retry: 1
  });
  const sendMutation = useMutation({
    mutationFn: () =>
      api(`/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({ body: draft })
      }),
    onSuccess: () => {
      setDraft("");
      void queryClient.invalidateQueries({ queryKey: ["conversation-messages", conversationId] });
      void queryClient.invalidateQueries({ queryKey: ["conversations"] });
    }
  });
  const muteMutation = useMutation({
    mutationFn: () => api(`/conversations/${conversationId}/mute`, { method: "POST", body: JSON.stringify({ enabled: true }) }),
    onSuccess: () => setStatus("Conversation muted."),
    onError: (error) => setStatus(readError(error))
  });
  const blockMutation = useMutation({
    mutationFn: () => api(`/conversations/${conversationId}/block`, { method: "POST", body: JSON.stringify({ enabled: true }) }),
    onSuccess: () => setStatus("Conversation blocked and moved to spam."),
    onError: (error) => setStatus(readError(error))
  });
  const visibleMessages =
    data?.map((message) => ({ id: message.id, mine: message.senderId === userId, body: message.body ?? "" })) ??
    (previewMode || conversationId?.startsWith("demo-") ? messages : []);

  return (
    <Screen>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <ArrowLeft color="#101214" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>Collaboration private conversation</Text>
      {status ? <Text style={styles.status}>{status}</Text> : null}

      <View style={styles.actions}>
        <Pressable
          style={styles.actionButton}
          onPress={() => {
            if (conversationId && !conversationId.startsWith("demo-")) muteMutation.mutate();
          }}
        >
          <Text style={styles.actionText}>Mute</Text>
        </Pressable>
        <Pressable
          style={styles.actionButton}
          onPress={() => {
            if (conversationId && !conversationId.startsWith("demo-")) blockMutation.mutate();
          }}
        >
          <Text style={styles.actionText}>Block</Text>
        </Pressable>
        <Pressable
          style={styles.actionButton}
          onPress={() => navigation.navigate("SafetySupport", { targetType: "MESSAGE", targetId: data?.[0]?.id })}
        >
          <Text style={styles.actionText}>Report</Text>
        </Pressable>
      </View>

      <View style={styles.thread}>
        {!visibleMessages.length ? <Text style={styles.empty}>No messages yet.</Text> : null}
        {visibleMessages.map((message) => (
          <View key={message.id} style={[styles.bubble, message.mine ? styles.mine : styles.theirs]}>
            <Text style={[styles.messageText, message.mine ? styles.mineText : styles.theirsText]}>{message.body}</Text>
          </View>
        ))}
      </View>

      <View style={styles.composer}>
        <ImagePlus color="#59606A" />
        <TextInput placeholder="Write a message" value={draft} onChangeText={setDraft} style={styles.input} />
        <Pressable
          style={styles.send}
          onPress={() => {
            if (conversationId && !conversationId.startsWith("demo-") && draft.trim()) sendMutation.mutate();
          }}
        >
          <Send color="#101214" size={18} />
        </Pressable>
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
  title: { fontSize: 34, fontWeight: "800", color: "#101214" },
  subtitle: { marginTop: 4, color: "#59606A", fontWeight: "600" },
  status: { marginTop: 10, color: "#59606A", fontWeight: "700" },
  actions: { marginTop: 16, flexDirection: "row", gap: 8 },
  actionButton: { borderRadius: 999, backgroundColor: "#F4F6F8", paddingHorizontal: 14, paddingVertical: 9 },
  actionText: { color: "#101214", fontWeight: "800" },
  thread: { marginTop: 28, gap: 12 },
  bubble: { maxWidth: "86%", borderRadius: 24, padding: 16 },
  mine: { alignSelf: "flex-end", backgroundColor: "#8ACE00" },
  theirs: { alignSelf: "flex-start", backgroundColor: "#F4F6F8" },
  messageText: { fontSize: 16, lineHeight: 22, fontWeight: "600" },
  empty: { color: "#59606A", fontWeight: "600" },
  mineText: { color: "#101214" },
  theirsText: { color: "#334155" },
  composer: { marginTop: 24, height: 58, borderRadius: 29, backgroundColor: "#F4F6F8", flexDirection: "row", alignItems: "center", paddingHorizontal: 16, gap: 12 },
  input: { flex: 1, fontSize: 16 },
  send: { height: 40, width: 40, borderRadius: 20, backgroundColor: "#8ACE00", alignItems: "center", justifyContent: "center" }
});
