import { FileText, Settings, ShieldCheck } from "lucide-react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { rankForFollowers } from "@fame4help/shared";
import { PrimaryButton } from "../components/PrimaryButton";
import { RankBadge } from "../components/RankBadge";
import { Screen } from "../components/Screen";
import { useSessionStore } from "../store/session";
import { api } from "../services/api";

type Profile = {
  username: string;
  bio?: string | null;
  followerCount: number;
  reachRankKey: string;
  categories: string[];
  mainPlatform?: string | null;
};

export function ProfileScreen() {
  const navigation = useNavigation<any>();
  const logout = useSessionStore((state) => state.logout);
  const queryClient = useQueryClient();
  const { data } = useQuery({
    queryKey: ["profile", "me"],
    queryFn: () => api<Profile>("/profiles/me"),
    retry: 1
  });
  const profile = data ?? {
    username: "famecreator",
    bio: "Premium creator profile with achievements, rates and social proof.",
    followerCount: 68000,
    reachRankKey: "r30k_75k",
    categories: ["Technology", "Travel"],
    mainPlatform: "INSTAGRAM"
  };
  const [followers, setFollowers] = useState(String(profile.followerCount));
  const [bio, setBio] = useState(profile.bio ?? "");
  const updateMutation = useMutation({
    mutationFn: () =>
      api("/profiles/me", {
        method: "PATCH",
        body: JSON.stringify({
          followerCount: Number(followers),
          bio,
          categories: profile.categories.length ? profile.categories : ["Technology"]
        })
      }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["profile", "me"] })
  });
  const rank = rankForFollowers(Number(followers) || profile.followerCount);

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>Profile</Text>
        <Settings color="#101214" />
      </View>
      <View style={styles.heroCard}>
        <View style={styles.avatar} />
        <Text style={styles.username}>@{profile.username}</Text>
        <Text style={styles.bio}>{profile.bio ?? "Tell brands what makes your audience valuable."}</Text>
        <View style={styles.badgeWrap}>
          <RankBadge rank={rank} />
        </View>
      </View>

      <View style={styles.editor}>
        <Text style={styles.editorTitle}>Creator data</Text>
        <Text style={styles.label}>Follower count</Text>
        <TextInput value={followers} onChangeText={setFollowers} keyboardType="number-pad" style={styles.input} />
        <Text style={styles.label}>Bio</Text>
        <TextInput value={bio} onChangeText={setBio} multiline style={styles.textarea} />
        <View style={styles.categoryRow}>
          {profile.categories.map((category) => (
            <Text key={category} style={styles.category}>{category}</Text>
          ))}
          <Text style={styles.category}>{profile.mainPlatform ?? "PLATFORM"}</Text>
        </View>
        <PrimaryButton onPress={() => updateMutation.mutate()}>{updateMutation.isPending ? "Saving..." : "Save profile"}</PrimaryButton>
      </View>

      <Pressable style={styles.safety} onPress={() => navigation.navigate("SafetySupport")}>
        <View style={styles.safetyTitleRow}>
          <ShieldCheck color="#8ACE00" />
          <Text style={styles.safetyTitle}>Safety center</Text>
        </View>
        <Text style={styles.safetyText}>Report users, manage blocking, download data or delete account.</Text>
      </Pressable>

      <Pressable style={styles.safety} onPress={() => navigation.navigate("Legal")}>
        <View style={styles.safetyTitleRow}>
          <FileText color="#8ACE00" />
          <Text style={styles.safetyTitle}>Legal & privacy</Text>
        </View>
        <Text style={styles.safetyText}>Terms, Privacy Policy, Community Guidelines, moderation rules and GDPR rights.</Text>
      </Pressable>

      <Pressable style={styles.donation} onPress={() => navigation.navigate("SafetySupport")}>
        <Text style={styles.donationTitle}>Support the App</Text>
        <Text style={styles.donationText}>Donations help develop Fame4Help. iOS payment flow will stay App Store compliant.</Text>
      </Pressable>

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
  editor: {
    marginTop: 24,
    borderRadius: 28,
    backgroundColor: "#FFFFFF",
    padding: 20,
    gap: 10
  },
  editorTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#101214"
  },
  label: {
    marginTop: 6,
    fontWeight: "800",
    color: "#101214"
  },
  input: {
    height: 52,
    borderRadius: 22,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 16
  },
  textarea: {
    minHeight: 104,
    borderRadius: 22,
    backgroundColor: "#F4F6F8",
    padding: 16,
    textAlignVertical: "top"
  },
  categoryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  category: {
    borderRadius: 999,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontWeight: "800",
    color: "#101214"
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
