import { Bell, SlidersHorizontal } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { campaignCategories } from "@fame4help/shared";
import { CampaignCard } from "../components/CampaignCard";
import { Screen } from "../components/Screen";
import { api } from "../services/api";
import { useSessionStore } from "../store/session";

type CampaignPreview = {
  id: string;
  title: string;
  description: string;
  categories: string[];
  isPaid: boolean;
  isBarter: boolean;
  budgetMin: number | null;
  budgetMax: number | null;
  requirements?: string[];
  requiredFollowerMin?: number | null;
  requiredRankKey?: string | null;
  requiredPlatforms?: string[];
  viewCount?: number;
  _count?: {
    applications: number;
    savedBy: number;
  };
};

const demoCampaigns: CampaignPreview[] = [
  { title: "Launch a clean tech gadget", description: "Looking for creators to promote a minimal desk accessory for founders.", budget: "$500-2,000", category: "Technology", applicants: 18 },
  { title: "Luxury skincare creator drop", description: "Premium UGC and short reels for a European beauty launch.", budget: "Paid + gifted", category: "Beauty", applicants: 31 },
  { title: "Indie music video reveal", description: "Creators with music, lifestyle or entertainment audience wanted.", budget: "Barter", category: "Music", applicants: 9 }
].map((campaign, index) => ({
  id: `demo-${index}`,
  title: campaign.title,
  description: campaign.description,
  categories: [campaign.category],
  isPaid: campaign.budget !== "Barter",
  isBarter: campaign.budget.includes("gifted") || campaign.budget === "Barter",
  budgetMin: campaign.budget === "$500-2,000" ? 500 : null,
  budgetMax: campaign.budget === "$500-2,000" ? 2000 : null,
  _count: { applications: campaign.applicants, savedBy: 0 }
}));

export function HomeScreen() {
  const navigation = useNavigation<any>();
  const previewMode = useSessionStore((state) => state.previewMode);
  const { data, isFetching, isError } = useQuery({
    queryKey: ["campaigns", "home"],
    queryFn: () => api<CampaignPreview[]>("/campaigns"),
    retry: 1
  });
  const campaigns = data?.length ? data : previewMode ? demoCampaigns : [];

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Newest campaigns</Text>
          <Text style={styles.title}>Fame4Help</Text>
        </View>
        <View style={styles.iconRow}>
          <SlidersHorizontal color="#101214" />
          <Bell color="#101214" />
        </View>
      </View>
      <View style={styles.chipRow}>
        {campaignCategories.slice(0, 6).map((category) => (
          <View key={category} style={styles.chip}>
            <Text style={styles.chipText}>{category}</Text>
          </View>
        ))}
      </View>
      {isFetching ? <Text style={styles.feedStatus}>Refreshing marketplace...</Text> : null}
      {isError && previewMode ? <Text style={styles.feedStatus}>Showing local preview campaigns.</Text> : null}
      {isError && !previewMode ? <Text style={styles.feedStatus}>Could not load campaigns. Check connection and try again.</Text> : null}
      {!isFetching && !campaigns.length ? <Text style={styles.feedStatus}>No campaigns available yet.</Text> : null}
      {campaigns.map((campaign) => (
        <CampaignCard
          key={campaign.id}
          title={campaign.title}
          description={campaign.description}
          category={campaign.categories[0] ?? "Campaign"}
          budget={formatBudget(campaign)}
          applicants={campaign._count?.applications ?? 0}
          {...(campaign.viewCount === undefined ? {} : { views: campaign.viewCount })}
          onPress={() => navigation.navigate("CampaignDetail", { campaign })}
        />
      ))}
    </Screen>
  );
}

function formatBudget(campaign: CampaignPreview) {
  if (campaign.budgetMin !== null && campaign.budgetMax !== null) {
    return `$${campaign.budgetMin.toLocaleString()}-${campaign.budgetMax.toLocaleString()}`;
  }
  if (campaign.isPaid && campaign.isBarter) return "Paid + gifted";
  if (campaign.isPaid) return "Paid";
  return "Barter";
}

const styles = StyleSheet.create({
  header: {
    marginBottom: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  eyebrow: {
    fontSize: 14,
    fontWeight: "600",
    color: "#59606A"
  },
  title: {
    fontSize: 38,
    fontWeight: "800",
    color: "#101214"
  },
  iconRow: {
    flexDirection: "row",
    gap: 12
  },
  chipRow: {
    marginBottom: 24,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  chip: {
    borderRadius: 999,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 16,
    paddingVertical: 8
  },
  chipText: {
    fontWeight: "600",
    color: "#101214"
  },
  feedStatus: {
    marginBottom: 12,
    color: "#59606A",
    fontWeight: "600"
  }
});
