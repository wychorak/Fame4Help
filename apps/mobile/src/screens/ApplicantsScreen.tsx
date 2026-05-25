import { useNavigation, useRoute } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Check, MessageCircle, SlidersHorizontal, X } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useState } from "react";
import { Screen } from "../components/Screen";
import { api } from "../services/api";
import { useSessionStore } from "../store/session";

type Applicant = {
  id: string;
  pitch?: string | null;
  proposedRate?: number | null;
  deliverables?: string[];
  status: string;
  match?: {
    percentage: number;
    followerOk: boolean;
    platformOk: boolean;
    categoryOk: boolean;
    rankOk: boolean;
  } | null;
  applicant: {
    profile?: {
      username: string;
      followerCount: number;
      reachRankKey: string;
      categories: string[];
      mainPlatform?: string | null;
    } | null;
  };
};

const demoApplicants: Applicant[] = [
  {
    id: "demo-applicant-1",
    pitch: "I can create a premium founder-facing reel and story set.",
    proposedRate: 1400,
    deliverables: ["1 reel", "3 stories"],
    status: "PENDING",
    match: { percentage: 100, followerOk: true, platformOk: true, categoryOk: true, rankOk: true },
    applicant: { profile: { username: "lena.creator", followerCount: 68000, reachRankKey: "r30k_75k", categories: ["Technology", "Travel"], mainPlatform: "INSTAGRAM" } }
  },
  {
    id: "demo-applicant-2",
    pitch: "Strong gaming/tech audience with high save rate.",
    proposedRate: 900,
    deliverables: ["1 TikTok", "1 short"],
    status: "PENDING",
    match: { percentage: 75, followerOk: true, platformOk: true, categoryOk: true, rankOk: false },
    applicant: { profile: { username: "pixel.launch", followerCount: 24000, reachRankKey: "r10k_30k", categories: ["Gaming", "Technology"], mainPlatform: "TIKTOK" } }
  }
];

export function ApplicantsScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const campaign = route.params?.campaign;
  const queryClient = useQueryClient();
  const previewMode = useSessionStore((state) => state.previewMode);
  const [sort, setSort] = useState<"reach" | "rate" | "newest">("reach");
  const [status, setStatus] = useState<"PENDING" | "ACCEPTED" | "REJECTED" | undefined>();
  const { data, isError } = useQuery({
    queryKey: ["campaign-applicants", campaign.id, sort, status],
    queryFn: () => api<Applicant[]>(applicantsQuery(campaign.id, sort, status)),
    retry: 1
  });
  const applicants = data?.length ? data : previewMode ? demoApplicants : [];
  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "ACCEPTED" | "REJECTED" }) =>
      api<{ conversation?: { id: string } | null }>(`/campaigns/applications/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      }),
    onSuccess: (result, variables) => {
      void queryClient.invalidateQueries({ queryKey: ["campaign-applicants", campaign.id] });
      if (variables.status === "ACCEPTED") {
        navigation.navigate("Conversation", { conversationId: result.conversation?.id, title: campaign.title });
      }
    }
  });

  return (
    <Screen>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <ArrowLeft color="#101214" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Applicants</Text>
          <Text style={styles.subtitle}>{campaign.title}</Text>
        </View>
        <View style={styles.filterButton}>
          <SlidersHorizontal color="#101214" />
        </View>
      </View>

      {isError && previewMode ? <Text style={styles.status}>Showing local preview applicants.</Text> : null}
      {isError && !previewMode ? <Text style={styles.status}>Could not load applicants for this campaign.</Text> : null}

      <View style={styles.filterRow}>
        {[
          ["reach", "Reach"],
          ["rate", "Rate"],
          ["newest", "Newest"]
        ].map(([value, label]) => (
          <Pressable key={value} onPress={() => setSort(value as typeof sort)} style={[styles.filter, sort === value && styles.activeFilter]}>
            <Text style={[styles.filterText, sort === value && styles.activeFilterText]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.statusFilterRow}>
        {[
          [undefined, "All"],
          ["PENDING", "Pending"],
          ["ACCEPTED", "Accepted"],
          ["REJECTED", "Rejected"]
        ].map(([value, label]) => (
          <Pressable key={label} onPress={() => setStatus(value as typeof status)} style={[styles.filter, status === value && styles.activeFilter]}>
            <Text style={[styles.filterText, status === value && styles.activeFilterText]}>{label}</Text>
          </Pressable>
        ))}
      </View>

      {!applicants.length ? <Text style={styles.status}>No applicants yet.</Text> : null}

      {applicants.map((item) => {
        const profile = item.applicant.profile;
        return (
          <View key={item.id} style={styles.card}>
            <View style={styles.avatar} />
            <View style={styles.cardBody}>
              <Text style={styles.name}>@{profile?.username ?? "creator"}</Text>
              <Text style={styles.meta}>{profile?.followerCount.toLocaleString() ?? "0"} followers - {profile?.reachRankKey ?? "rank"}</Text>
              <Text style={styles.pitch}>{item.pitch}</Text>
              <View style={styles.tags}>
                <Text style={styles.tag}>{profile?.mainPlatform ?? "PLATFORM"}</Text>
                <Text style={styles.tag}>${item.proposedRate ?? "flexible"}</Text>
                <Text style={[styles.tag, styles.matchTag]}>{item.match?.percentage ?? 0}% match</Text>
              </View>
              <View style={styles.matchRow}>
                <Text style={item.match?.followerOk ? styles.matchOk : styles.matchMiss}>Reach</Text>
                <Text style={item.match?.platformOk ? styles.matchOk : styles.matchMiss}>Platform</Text>
                <Text style={item.match?.categoryOk ? styles.matchOk : styles.matchMiss}>Category</Text>
                <Text style={item.match?.rankOk ? styles.matchOk : styles.matchMiss}>Rank</Text>
              </View>
              <View style={styles.actions}>
                <Pressable
                  style={styles.accept}
                  onPress={() => {
                    if (item.id.startsWith("demo-")) navigation.navigate("Conversation", { title: profile?.username ?? "Creator" });
                    else statusMutation.mutate({ id: item.id, status: "ACCEPTED" });
                  }}
                >
                  <Check color="#101214" size={18} />
                  <Text style={styles.actionText}>Accept</Text>
                </Pressable>
                <Pressable
                  style={styles.reject}
                  onPress={() => {
                    if (!item.id.startsWith("demo-")) statusMutation.mutate({ id: item.id, status: "REJECTED" });
                  }}
                >
                  <X color="#59606A" size={18} />
                  <Text style={styles.rejectText}>Reject</Text>
                </Pressable>
                <Pressable style={styles.chat} onPress={() => navigation.navigate("Conversation", { title: profile?.username ?? "Creator" })}>
                  <MessageCircle color="#101214" size={18} />
                </Pressable>
              </View>
            </View>
          </View>
        );
      })}
    </Screen>
  );
}

function applicantsQuery(campaignId: string, sort: "reach" | "rate" | "newest", status?: "PENDING" | "ACCEPTED" | "REJECTED") {
  const params = [`sort=${encodeURIComponent(sort)}`];
  if (status) params.push(`status=${encodeURIComponent(status)}`);
  return `/campaigns/${campaignId}/applications?${params.join("&")}`;
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
  backText: { fontWeight: "700", color: "#101214" },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  title: { fontSize: 38, fontWeight: "800", color: "#101214" },
  subtitle: { marginTop: 4, maxWidth: 270, color: "#59606A" },
  filterButton: { height: 48, width: 48, borderRadius: 24, backgroundColor: "#F4F6F8", alignItems: "center", justifyContent: "center" },
  status: { marginTop: 16, color: "#59606A", fontWeight: "600" },
  filterRow: { marginTop: 20, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  statusFilterRow: { marginTop: 10, marginBottom: 20, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filter: { borderRadius: 999, backgroundColor: "#F4F6F8", paddingHorizontal: 14, paddingVertical: 9 },
  filterText: { fontWeight: "700", color: "#101214" },
  activeFilter: { backgroundColor: "#101214" },
  activeFilterText: { color: "#FFFFFF" },
  card: { marginBottom: 14, borderRadius: 28, backgroundColor: "#FFFFFF", padding: 18, flexDirection: "row", gap: 14 },
  avatar: { height: 58, width: 58, borderRadius: 29, backgroundColor: "#8ACE00" },
  cardBody: { flex: 1 },
  name: { fontSize: 18, fontWeight: "800", color: "#101214" },
  meta: { marginTop: 3, color: "#59606A", fontWeight: "600" },
  pitch: { marginTop: 10, lineHeight: 21, color: "#334155" },
  tags: { marginTop: 12, flexDirection: "row", gap: 8 },
  tag: { overflow: "hidden", borderRadius: 999, backgroundColor: "#DCFCE7", paddingHorizontal: 10, paddingVertical: 6, fontWeight: "700", color: "#101214" },
  matchTag: { backgroundColor: "#E0E7FF" },
  matchRow: { marginTop: 10, flexDirection: "row", flexWrap: "wrap", gap: 6 },
  matchOk: { borderRadius: 999, backgroundColor: "#F0FCE7", paddingHorizontal: 8, paddingVertical: 5, fontSize: 11, fontWeight: "800", color: "#166534" },
  matchMiss: { borderRadius: 999, backgroundColor: "#F4F6F8", paddingHorizontal: 8, paddingVertical: 5, fontSize: 11, fontWeight: "800", color: "#64748B" },
  actions: { marginTop: 14, flexDirection: "row", gap: 8 },
  accept: { flex: 1, height: 42, borderRadius: 21, backgroundColor: "#8ACE00", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  reject: { flex: 1, height: 42, borderRadius: 21, backgroundColor: "#F4F6F8", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  chat: { height: 42, width: 42, borderRadius: 21, backgroundColor: "#F4F6F8", alignItems: "center", justifyContent: "center" },
  actionText: { fontWeight: "800", color: "#101214" },
  rejectText: { fontWeight: "800", color: "#59606A" }
});
