import { Bookmark, Sparkles } from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { tokens } from "../theme/tokens";

type Props = {
  title: string;
  description: string;
  budget: string;
  category: string;
  applicants: number;
  views?: number;
  onPress?: () => void;
};

export function CampaignCard({ title, description, budget, category, applicants, views, onPress }: Props) {
  return (
    <Pressable onPress={onPress} style={[styles.card, tokens.shadow.soft]}>
      <View style={styles.topRow}>
        <View style={styles.category}>
          <Sparkles size={16} color={tokens.color.fame} />
          <Text style={styles.categoryText}>{category}</Text>
        </View>
        <Bookmark size={21} color={tokens.color.slate} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
      <View style={styles.bottomRow}>
        <Text style={styles.budget}>{budget}</Text>
        <Text style={styles.meta}>{applicants} applicants{views === undefined ? "" : ` · ${views} views`}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    padding: 20
  },
  topRow: {
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  category: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    backgroundColor: "#F0FCE7",
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  categoryText: {
    marginLeft: 8,
    fontSize: 12,
    fontWeight: "700",
    color: "#101214"
  },
  title: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "700",
    color: "#101214"
  },
  description: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 24,
    color: "#59606A"
  },
  bottomRow: {
    marginTop: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  budget: {
    fontWeight: "700",
    color: "#101214"
  },
  meta: {
    fontSize: 14,
    color: "#59606A"
  }
});
