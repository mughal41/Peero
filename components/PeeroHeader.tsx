import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Image, Platform, Text, TouchableOpacity, View } from "react-native";

interface PeeroHeaderProps {
  /** Show back arrow button */
  showBack?: boolean;
  /** Optional title displayed after the logo (replaces page-level titles like "Edit Route") */
  subtitle?: string;
  /** Right-side action icon name */
  rightIcon?: keyof typeof MaterialIcons.glyphMap;
  /** Right-side action callback */
  onRightPress?: () => void;
  /** Additional right-side content (replaces the default notification icon) */
  rightContent?: React.ReactNode;
  /** Custom back press handler */
  onBackPress?: () => void;
  /** Shift logo+name to the right side */
  brandingOnRight?: boolean;
}

/**
 * Unified Peero branded header used across all screens.
 * Displays the 🚗 logo tile + "Peero" name consistently.
 */
export default function PeeroHeader({
  showBack = false,
  subtitle,
  rightIcon,
  onRightPress,
  rightContent,
  onBackPress,
  brandingOnRight = false,
}: PeeroHeaderProps) {
  const branding = (
    <View className="flex-row items-center gap-3">
      <View
        className="w-12 h-12 bg-emerald-500 rounded-2xl items-center justify-center overflow-hidden"
        style={{
          // transform: [{ rotate: brandingOnRight ? "-6deg" : "6deg" }],
          elevation: 10,
          ...Platform.select({
            ios: {
              shadowColor: "#10b981",
              shadowOpacity: 0.3,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 6 },
            },
            web: {
              // @ts-ignore
              boxShadow: "0px 6px 10px rgba(16, 185, 129, 0.3)",
            }
          })
        }}
      >
        <Image
          source={require("../assets/images/app-icon.png")}
          resizeMode="cover"
          style={{ width: "100%", height: "100%" }}
        />
      </View>

    </View>
  );

  return (
    <View className="px-6 py-4 flex-row justify-between items-center bg-background/60 backdrop-blur-xl border-b border-white/5">
      <View className="flex-row items-center gap-3">
        {showBack && (
          <TouchableOpacity
            className="p-2 -ml-2 rounded-full bg-white/5"
            onPress={onBackPress || (() => router.back())}
          >
            <MaterialIcons name="arrow-back" size={24} color="#4edea3" />
          </TouchableOpacity>
        )}
        {!brandingOnRight && branding}
        {subtitle && (
          <>
            {!brandingOnRight && <View className="w-[1px] h-5 bg-white/10 mx-1" />}
            <Text className="text-sm font-bold text-on-surface-variant tracking-tight" numberOfLines={1}>
              {subtitle}
            </Text>
          </>
        )}
      </View>

      {brandingOnRight ? (
        branding
      ) : rightContent ? (
        rightContent
      ) : rightIcon ? (
        <TouchableOpacity
          className="w-10 h-10 items-center justify-center rounded-xl bg-emerald-500/10"
          onPress={onRightPress}
        >
          <MaterialIcons name={rightIcon} size={24} color="#4edea3" />
        </TouchableOpacity>
      ) : (
        <View className="w-10" /> // Spacer for balance if no icon
      )}
    </View>
  );
}
