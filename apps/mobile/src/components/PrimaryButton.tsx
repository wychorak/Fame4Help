import { PropsWithChildren } from "react";
import { Pressable, StyleSheet, Text } from "react-native";

export function PrimaryButton({ children, disabled, onPress }: PropsWithChildren<{ disabled?: boolean; onPress?: () => void }>) {
  return (
    <Pressable disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.button, disabled && styles.disabled, pressed && !disabled && styles.pressed]}>
      <Text style={[styles.text, disabled && styles.disabledText]}>{children}</Text>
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
  disabled: {
    backgroundColor: "#E5E7EB"
  },
  text: {
    fontSize: 16,
    fontWeight: "700",
    color: "#101214"
  },
  disabledText: {
    color: "#71717A"
  }
});
