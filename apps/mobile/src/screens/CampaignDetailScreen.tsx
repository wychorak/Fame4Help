import { useNavigation, useRoute } from "@react-navigation/native";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BarChart3, CheckCircle2, MessageCircle, UsersRound } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { api } from "../services/api";

type Campaign = {
  id: string;
  title: string;
  description: string;
  categories: string[];
  requirements?: string[];
  requiredFollowerMin?: number | null;
  requiredRankKey?: string | null;
  requiredPlatforms?: string[];
  isPaid: boolean;
  isBarter: boolean;
  budgetMin: number | null;
  budgetMax: number | null;
  viewCount?: number;
  stats?: {
    views: number;
    applications: number;
    saves: number;
    applyRate: number;
  };
  _count?: {
    applications: number;
    savedBy: number;
  };
};

export function CampaignDetailScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const initial = route.params?.campaign as Campaign;
  const { data } = useQuery({
    queryKey: ["campaign", initial.id],
    queryFn: () => api<Campaign>(`/campaigns/${initial.id}`),
    initialData: initial.id.startsWith("demo-") ? initial : undefined,
    retry: 1
  });
  const campaign = data ?? initial;
  const stats = campaign.stats ?? {
    views: campaign.viewCount ?? 0,
    applications: campaign._count?.applications ?? 0,
    saves: campaign._count?.savedBy ?? 0,
    applyRate: 0
  };

  return (
    <Screen>
      <Pressable onPress={() => navigation.goBack()} style={styles.back}>
        <ArrowLeft color="#101214" />
        <Text style={styles.backText}>Back</Text>
      </Pressable>

      <View style={styles.hero}>
        <Text style={styles.category}>{campaign.categories[0] ?? "Campaign"}</Text>
        <Text style={styles.title}>{campaign.title}</Text>
        <Text style={styles.description}>{campaign.description}</Text>
        <Text style={styles.budget}>{formatBudget(campaign)}</Text>
      </View>

      <View style={styles.statsGrid}>
        <Metric icon={<BarChart3 color="#8ACE00" />} label="Views" value={String(stats.views)} />
        <Metric icon={<UsersRound color="#8ACE00" />} label="Applicants" value={String(stats.applications)} />
        <Metric icon={<CheckCircle2 color="#8ACE00" />} label="Saves" value={String(stats.saves)} />
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Requirements</Text>
        {requirementLines(campaign).map((item) => (
          <View key={item} style={styles.requirement}>
            <CheckCircle2 size={18} color="#8ACE00" />
            <Text style={styles.requirementText}>{item}</Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <PrimaryButton onPress={() => navigation.navigate("ApplyCampaign", { campaign })}>Apply to collaborate</PrimaryButton>
        <Pressable onPress={() => navigation.navigate("Applicants", { campaign })} style={styles.secondaryAction}>
          <UsersRound color="#101214" />
          <Text style={styles.secondaryText}>Review applicants</Text>
        </Pressable>
        <Pressable onPress={() => navigation.navigate("Conversation", { title: campaign.title })} style={styles.secondaryAction}>
          <MessageCircle color="#101214" />
          <Text style={styles.secondaryText}>Open private chat</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <View style={styles.metric}>
      {icon}
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function requirementLines(campaign: Campaign) {
  return [
    ...(campaign.requirements?.length ? campaign.requirements : ["Clear deliverables", "Creator must match campaign category"]),
    campaign.requiredFollowerMin ? `Minimum reach: ${campaign.requiredFollowerMin.toLocaleString()} followers` : "Reach requirement: flexible",
    campaign.requiredRankKey ? `Preferred rank: ${campaign.requiredRankKey}` : "Rank: open",
    campaign.requiredPlatforms?.length ? `Platforms: ${campaign.requiredPlatforms.join(", ")}` : "Platforms: open"
  ];
}

function formatBudget(campaign: Campaign) {
  if (campaign.budgetMin !== null && campaign.budgetMax !== null) return `$${campaign.budgetMin}-${campaign.budgetMax}`;
  if (campaign.isPaid && campaign.isBarter) return "Paid + gifted";
  if (campaign.isPaid) return "Paid collaboration";
  return "Barter collaboration";
}

const styles = StyleSheet.create({
  back: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 20 },
  backText: { fontWeight: "700", color: "#101214" },
  hero: { borderRadius: 32, backgroundColor: "#101214", padding: 24 },
  category: { alignSelf: "flex-start", borderRadius: 999, backgroundColor: "#8ACE00", paddingHorizontal: 12, paddingVertical: 7, fontWeight: "800", color: "#101214" },
  title: { marginTop: 18, fontSize: 34, lineHeight: 40, fontWeight: "800", color: "#FFFFFF" },
  description: { marginTop: 12, fontSize: 16, lineHeight: 24, color: "#D4D4D8" },
  budget: { marginTop: 22, fontSize: 18, fontWeight: "800", color: "#8ACE00" },
  statsGrid: { marginTop: 18, flexDirection: "row", gap: 10 },
  metric: { flex: 1, borderRadius: 22, backgroundColor: "#F4F6F8", padding: 14 },
  metricValue: { marginTop: 10, fontSize: 22, fontWeight: "800", color: "#101214" },
  metricLabel: { marginTop: 2, fontSize: 12, color: "#59606A" },
  panel: { marginTop: 18, borderRadius: 28, backgroundColor: "#FFFFFF", padding: 20 },
  panelTitle: { fontSize: 20, fontWeight: "800", color: "#101214" },
  requirement: { marginTop: 13, flexDirection: "row", alignItems: "center", gap: 10 },
  requirementText: { flex: 1, color: "#334155", fontWeight: "600" },
  actions: { marginTop: 22, gap: 12 },
  secondaryAction: { height: 54, borderRadius: 27, backgroundColor: "#F4F6F8", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  secondaryText: { fontWeight: "800", color: "#101214" }
});
