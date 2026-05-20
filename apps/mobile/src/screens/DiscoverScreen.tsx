import { Search } from "lucide-react-native";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { influencerCategories, reachRanks } from "@fame4help/shared";
import { RankBadge } from "../components/RankBadge";
import { Screen } from "../components/Screen";

export function DiscoverScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Discover</Text>
      <View style={styles.search}>
        <Search color="#59606A" />
        <TextInput placeholder="Search campaigns or creators" style={styles.searchInput} />
      </View>
      <Text style={styles.sectionTitle}>Reach ranks</Text>
      <View style={styles.wrap}>
        {reachRanks.map((rank) => <RankBadge key={rank.key} rank={rank} />)}
      </View>
      <Text style={[styles.sectionTitle, styles.spaced]}>Creator categories</Text>
      <View style={styles.wrap}>
        {influencerCategories.map((category) => (
          <View key={category} style={styles.category}>
            <Text style={styles.categoryText}>{category}</Text>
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
  search: {
    marginVertical: 24,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 28,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 16
  },
  searchInput: {
    marginLeft: 12,
    height: 56,
    flex: 1,
    fontSize: 16
  },
  sectionTitle: {
    marginBottom: 12,
    fontSize: 18,
    fontWeight: "700",
    color: "#101214"
  },
  spaced: {
    marginTop: 32
  },
  wrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  category: {
    borderRadius: 999,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 12
  },
  categoryText: {
    fontWeight: "600",
    color: "#334155"
  }
});
