import { PropsWithChildren } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

export function PrimaryButton({ children, onPress }: PropsWithChildren<{ onPress?: () => void }>) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Text style={styles.text}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 56,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    backgroundColor: "#8ACE00",
    paddingHorizontal: 24
  },
  pressed: {
    opacity: 0.8
  },
  text: {
    fontSize: 16,
    fontWeight: "700",
    color: "#101214"
  }
});
