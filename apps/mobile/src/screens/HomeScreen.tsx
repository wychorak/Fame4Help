import { Bell, SlidersHorizontal } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { campaignCategories } from "@fame4help/shared";
import { CampaignCard } from "../components/CampaignCard";
import { Screen } from "../components/Screen";

const campaigns = [
  { title: "Launch a clean tech gadget", description: "Looking for creators to promote a minimal desk accessory for founders.", budget: "$500-2,000", category: "Technology", applicants: 18 },
  { title: "Luxury skincare creator drop", description: "Premium UGC and short reels for a European beauty launch.", budget: "Paid + gifted", category: "Beauty", applicants: 31 },
  { title: "Indie music video reveal", description: "Creators with music, lifestyle or entertainment audience wanted.", budget: "Barter", category: "Music", applicants: 9 }
];

export function HomeScreen() {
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
      {campaigns.map((campaign) => (
        <CampaignCard key={campaign.title} {...campaign} />
      ))}
    </Screen>
  );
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
  }
});
