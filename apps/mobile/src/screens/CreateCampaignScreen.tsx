import { ImagePlus } from "lucide-react-native";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { campaignCategories } from "@fame4help/shared";
import { useState } from "react";
import { PrimaryButton } from "../components/PrimaryButton";
import { Screen } from "../components/Screen";
import { api } from "../services/api";

export function CreateCampaignScreen() {
  const navigation = useNavigation<any>();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("Creator launch campaign");
  const [description, setDescription] = useState("Looking for creators who can make a polished short-form launch feel native.");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Technology"]);
  const [isBarter, setIsBarter] = useState(false);
  const [isPaid, setIsPaid] = useState(true);
  const [budgetMin, setBudgetMin] = useState("500");
  const [budgetMax, setBudgetMax] = useState("2000");
  const mutation = useMutation({
    mutationFn: () =>
      api("/campaigns", {
        method: "POST",
        body: JSON.stringify({
          title,
          description,
          categories: selectedCategories,
          requirements: ["Clear deliverables", "Creator must match campaign category"],
          isBarter,
          isPaid,
          budgetMin: Number(budgetMin),
          budgetMax: Number(budgetMax),
          requiredFollowerMin: 10000,
          requiredRankKey: "r10k_30k",
          requiredPlatforms: ["INSTAGRAM", "TIKTOK"]
        })
      }),
    onSuccess: (campaign) => {
      void queryClient.invalidateQueries({ queryKey: ["campaigns", "home"] });
      navigation.navigate("CampaignDetail", { campaign });
    }
  });

  const toggleCategory = (category: string) => {
    setSelectedCategories((current) => {
      if (current.includes(category)) return current.filter((item) => item !== category);
      if (current.length >= 3) return current;
      return [...current, category];
    });
  };

  return (
    <Screen>
      <Text style={styles.title}>Create offer</Text>
      <Text style={styles.subcopy}>Post a polished collaboration brief for creators.</Text>
      <View style={styles.form}>
        <TextInput placeholder="Campaign title" value={title} onChangeText={setTitle} style={styles.input} />
        <TextInput
          placeholder="Description, max 200 chars"
          value={description}
          onChangeText={setDescription}
          multiline
          style={styles.textarea}
        />
        <View style={styles.categoryWrap}>
          {campaignCategories.slice(0, 8).map((category) => (
            <Pressable
              key={category}
              onPress={() => toggleCategory(category)}
              style={[styles.categoryChip, selectedCategories.includes(category) && styles.categoryChipActive]}
            >
              <Text style={styles.categoryText}>{category}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.upload}>
          <ImagePlus color="#59606A" />
          <Text style={styles.uploadText}>Add campaign images</Text>
        </View>
        <View style={styles.toggleRow}>
          <Pressable onPress={() => setIsBarter((value) => !value)} style={[styles.toggle, isBarter && styles.activeToggle]}>
            <Text style={styles.toggleTitle}>Barter</Text>
            <Text style={styles.toggleText}>Gift, access or exchange.</Text>
          </Pressable>
          <Pressable onPress={() => setIsPaid((value) => !value)} style={[styles.toggle, isPaid && styles.activeToggle]}>
            <Text style={styles.toggleTitle}>Paid</Text>
            <Text style={styles.toggleText}>Budget visible to creators.</Text>
          </Pressable>
        </View>
        <View style={styles.budgetRow}>
          <TextInput value={budgetMin} onChangeText={setBudgetMin} keyboardType="number-pad" placeholder="Min" style={[styles.input, styles.budgetInput]} />
          <TextInput value={budgetMax} onChangeText={setBudgetMax} keyboardType="number-pad" placeholder="Max" style={[styles.input, styles.budgetInput]} />
        </View>
        {mutation.isError ? <Text style={styles.error}>Could not publish yet. Check login/API and try again.</Text> : null}
        <PrimaryButton onPress={() => mutation.mutate()}>{mutation.isPending ? "Publishing..." : "Publish campaign"}</PrimaryButton>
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
  subcopy: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 24,
    color: "#59606A"
  },
  form: {
    marginTop: 32,
    gap: 16
  },
  input: {
    height: 56,
    borderRadius: 28,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 20,
    fontSize: 16
  },
  textarea: {
    minHeight: 128,
    borderRadius: 28,
    backgroundColor: "#F4F6F8",
    padding: 20,
    fontSize: 16,
    textAlignVertical: "top"
  },
  upload: {
    height: 112,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#CBD5E1"
  },
  uploadText: {
    marginTop: 8,
    color: "#59606A"
  },
  categoryWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8
  },
  categoryChip: {
    borderRadius: 999,
    backgroundColor: "#F4F6F8",
    paddingHorizontal: 14,
    paddingVertical: 9
  },
  categoryChipActive: {
    backgroundColor: "#DCFCE7"
  },
  categoryText: {
    fontWeight: "800",
    color: "#101214"
  },
  toggleRow: {
    flexDirection: "row",
    gap: 12
  },
  toggle: {
    flex: 1,
    borderRadius: 24,
    backgroundColor: "#F4F6F8",
    padding: 16
  },
  activeToggle: {
    backgroundColor: "#DCFCE7"
  },
  budgetRow: {
    flexDirection: "row",
    gap: 12
  },
  budgetInput: {
    flex: 1
  },
  error: {
    color: "#E11D48",
    fontWeight: "700"
  },
  toggleTitle: {
    fontWeight: "700",
    color: "#101214"
  },
  toggleText: {
    marginTop: 4,
    fontSize: 12,
    color: "#59606A"
  }
});
