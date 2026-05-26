import { useNavigation } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bell, CheckCheck } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Screen } from "../components/Screen";
import { api } from "../services/api";

type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, string> | null;
  readAt?: string | null;
  createdAt: string;
};

export function NotificationsScreen() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const { data, isFetching, isError } = useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<NotificationItem[]>("/notifications"),
    retry: 1
  });
  const notifications = data ?? [];
  const unread = notifications.filter((item) => !item.readAt).length;
  const readMutation = useMutation({
    mutationFn: (id: string) => api(`/notifications/${id}/read`, { method: "PATCH" }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] })
  });
  const readAllMutation = useMutation({
    mutationFn: () => api("/notifications/read-all", { method: "PATCH" }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] })
  });

  return (
    <Screen>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <ArrowLeft color="#101214" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>{unread} unread</Text>
          <Text style={styles.title}>Notifications</Text>
        </View>
        <Pressable onPress={() => readAllMutation.mutate()} style={styles.iconButton}>
          <CheckCheck color="#101214" />
        </Pressable>
      </View>

      {isFetching ? <Text style={styles.status}>Refreshing notifications...</Text> : null}
      {isError ? <Text style={styles.status}>Could not load notifications.</Text> : null}
      {!isFetching && notifications.length === 0 ? <Text style={styles.status}>No notifications yet.</Text> : null}

      <View style={styles.list}>
        {notifications.map((item) => (
          <Pressable key={item.id} onPress={() => readMutation.mutate(item.id)} style={[styles.card, !item.readAt && styles.unreadCard]}>
            <View style={styles.cardIcon}>
              <Bell size={18} color="#101214" />
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardText}>{item.body}</Text>
              <Text style={styles.cardMeta}>{notificationLabel(item.type)} - {new Date(item.createdAt).toLocaleString()}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

function notificationLabel(type: string) {
  if (type.includes("message")) return "Message";
  if (type.includes("application")) return "Application";
  return "Fame4Help";
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
  backText: { fontWeight: "700", color: "#101214" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  eyebrow: { fontSize: 14, fontWeight: "700", color: "#59606A" },
  title: { fontSize: 36, fontWeight: "800", color: "#101214" },
  iconButton: { height: 48, width: 48, borderRadius: 24, backgroundColor: "#F4F6F8", alignItems: "center", justifyContent: "center" },
  status: { marginTop: 18, color: "#59606A", fontWeight: "700" },
  list: { marginTop: 24, gap: 12 },
  card: { borderRadius: 26, backgroundColor: "#FFFFFF", padding: 16, flexDirection: "row", gap: 12 },
  unreadCard: { borderWidth: 1, borderColor: "#8ACE00" },
  cardIcon: { height: 40, width: 40, borderRadius: 20, backgroundColor: "#DCFCE7", alignItems: "center", justifyContent: "center" },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 17, fontWeight: "800", color: "#101214" },
  cardText: { marginTop: 4, color: "#59606A", lineHeight: 21 },
  cardMeta: { marginTop: 10, fontSize: 12, fontWeight: "700", color: "#8ACE00" }
});
