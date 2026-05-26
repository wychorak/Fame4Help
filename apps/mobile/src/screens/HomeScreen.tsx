import { Bell, SlidersHorizontal } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import { useState } from "react";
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
  const [category, setCategory] = useState<string | undefined>();
  const [sort, setSort] = useState<"newest" | "popular" | "budget">("newest");
  const { data, isFetching, isError } = useQuery({
    queryKey: ["campaigns", "home", category, sort],
    queryFn: () => api<CampaignPreview[]>(campaignQuery(category, sort)),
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
          <Pressable onPress={() => navigation.navigate("Notifications")} style={styles.iconButton}>
            <Bell color="#101214" />
          </Pressable>
        </View>
      </View>
      <View style={styles.chipRow}>
        <Pressable onPress={() => setCategory(undefined)} style={[styles.chip, !category && styles.activeChip]}>
          <Text style={styles.chipText}>All</Text>
        </Pressable>
        {campaignCategories.slice(0, 6).map((item) => (
          <Pressable key={item} onPress={() => setCategory(item)} style={[styles.chip, category === item && styles.activeChip]}>
            <Text style={styles.chipText}>{item}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.sortRow}>
        {[
          ["newest", "Newest"],
          ["popular", "Trending"],
          ["budget", "Budget"]
        ].map(([value, label]) => (
          <Pressable key={value} onPress={() => setSort(value as typeof sort)} style={[styles.sortChip, sort === value && styles.activeSortChip]}>
            <Text style={[styles.sortText, sort === value && styles.activeSortText]}>{label}</Text>
          </Pressable>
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

function campaignQuery(category: string | undefined, sort: "newest" | "popular" | "budget") {
  const params = [`sort=${encodeURIComponent(sort)}`];
  if (category) params.push(`category=${encodeURIComponent(category)}`);
  return `/campaigns?${params.join("&")}`;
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
    alignItems: "center",
    gap: 12
  },
  iconButton: {
    height: 32,
    width: 32,
    alignItems: "center",
    justifyContent: "center"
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
  activeChip: {
    backgroundColor: "#DCFCE7"
  },
  chipText: {
    fontWeight: "600",
    color: "#101214"
  },
  sortRow: {
    marginBottom: 18,
    flexDirection: "row",
    gap: 8
  },
  sortChip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#E4E7EC",
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  activeSortChip: {
    borderColor: "#8ACE00",
    backgroundColor: "#101214"
  },
  sortText: {
    fontWeight: "800",
    color: "#59606A"
  },
  activeSortText: {
    color: "#FFFFFF"
  },
  feedStatus: {
    marginBottom: 12,
    color: "#59606A",
    fontWeight: "600"
  }
});
