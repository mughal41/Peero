import React from "react";
import { View, Platform, StyleSheet, ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

interface GlowOrbProps {
  size?: number;
  color?: string;
  opacity?: number;
  blur?: number;
  style?: ViewStyle;
}

/**
 * A native-compatible bloom/glow effect.
 * Uses BlurView on Native and filter: blur() on Web.
 */
export default function GlowOrb({ 
  size = 160, 
  color = "#4edea3", 
  opacity = 0.15, 
  blur = 35,
  style 
}: GlowOrbProps) {
  return (
    <View
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: opacity,
          // @ts-ignore
          filter: `blur(${blur}px)`,
          zIndex: 0,
        },
        style,
      ]}
      pointerEvents="none"
    />
  );
}
