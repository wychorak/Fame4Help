import { Settings, ShieldCheck } from "lucide-react-native";
import { StyleSheet, Text, View } from "react-native";
import { reachRanks } from "@fame4help/shared";
import { PrimaryButton } from "../components/PrimaryButton";
import { RankBadge } from "../components/RankBadge";
import { Screen } from "../components/Screen";
import { useSessionStore } from "../store/session";

export function ProfileScreen() {
  const logout = useSessionStore((state) => state.logout);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <Settings color="#101214" />
      </View>
      <View style={styles.heroCard}>
        <View style={styles.avatar} />
        <Text style={styles.username}>@famecreator</Text>
        <Text style={styles.bio}>Premium creator profile with achievements, rates and social proof.</Text>
        <View style={styles.badgeWrap}>
          <RankBadge rank={reachRanks[5]!} />
        </View>
      </View>

      <View style={styles.safety}>
        <View style={styles.safetyTitleRow}>
          <ShieldCheck color="#8ACE00" />
          <Text style={styles.safetyTitle}>Safety center</Text>
        </View>
        <Text style={styles.safetyText}>Report users, manage blocking, download data or delete account.</Text>
      </View>

      <View style={styles.donation}>
        <Text style={styles.donationTitle}>Support the App</Text>
        <Text style={styles.donationText}>Donations help develop Fame4Help. iOS payment flow will stay App Store compliant.</Text>
      </View>

      <View style={styles.logout}>
        <PrimaryButton onPress={logout}>Log out</PrimaryButton>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between"
  },
  title: {
    fontSize: 38,
    fontWeight: "800",
    color: "#101214"
  },
  heroCard: {
    marginTop: 32,
    borderRadius: 32,
    backgroundColor: "#101214",
    padding: 24
  },
  avatar: {
    height: 96,
    width: 96,
    borderRadius: 999,
    backgroundColor: "#8ACE00"
  },
  username: {
    marginTop: 20,
    fontSize: 30,
    fontWeight: "800",
    color: "#FFFFFF"
  },
  bio: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 24,
    color: "#D4D4D8"
  },
  badgeWrap: {
    marginTop: 20,
    alignSelf: "flex-start"
  },
  safety: {
    marginTop: 24,
    borderRadius: 28,
    backgroundColor: "#F4F6F8",
    padding: 20
  },
  safetyTitleRow: {
    flexDirection: "row",
    alignItems: "center"
  },
  safetyTitle: {
    marginLeft: 8,
    fontSize: 18,
    fontWeight: "700",
    color: "#101214"
  },
  safetyText: {
    marginTop: 8,
    color: "#59606A"
  },
  donation: {
    marginTop: 24,
    borderRadius: 28,
    backgroundColor: "#DCFCE7",
    padding: 20
  },
  donationTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#101214"
  },
  donationText: {
    marginTop: 8,
    color: "#334155"
  },
  logout: {
    marginTop: 32
  }
});
