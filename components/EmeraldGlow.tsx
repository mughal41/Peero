import { View, Platform, StyleSheet } from "react-native";
import GlowOrb from "./GlowOrb";

/**
 * Ambient emerald glow orbs for the background of any screen.
 * Matches the OnboardingScreen's signature glow effect.
 * Place this as the first child inside a flex-1 container with relative positioning.
 */
export default function EmeraldGlow() {
  if (Platform.OS === "web") {
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <GlowOrb color="rgba(78, 222, 163, 1)" size={280} opacity={0.12} blur={60} style={{ top: -80, left: -80 }} />
        <GlowOrb color="rgba(78, 222, 163, 1)" size={240} opacity={0.10} blur={60} style={{ bottom: 120, right: -60 }} />
      </View>
    );
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <GlowOrb color="rgba(78, 222, 163, 1)" size={350} opacity={0.35} blur={80} style={{ top: -100, left: -100 }} />
      <GlowOrb color="rgba(78, 222, 163, 1)" size={300} opacity={0.25} blur={60} style={{ bottom: 80, right: -80 }} />
    </View>
  );
}


