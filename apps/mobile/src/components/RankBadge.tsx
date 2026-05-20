import { StyleSheet, Text, View } from "react-native";
import { ReachRank } from "@fame4help/shared";

export function RankBadge({ rank }: { rank: ReachRank }) {
  return (
    <View style={[styles.badge, { backgroundColor: rank.color }]}>
      <View style={[styles.dot, { backgroundColor: rank.accent }]} />
      <Text style={styles.text}>{rank.label} · {rank.prestige}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8
  },
  dot: {
    marginRight: 8,
    height: 10,
    width: 10,
    borderRadius: 999
  },
  text: {
    fontSize: 12,
    fontWeight: "700",
    color: "#101214"
  }
});
