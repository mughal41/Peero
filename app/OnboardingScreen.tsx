import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from "expo-linear-gradient";
import { router } from 'expo-router';
import React from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import EmeraldGlow from "../components/EmeraldGlow";
import PeeroHeader from "../components/PeeroHeader";
function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: keyof typeof MaterialIcons.glyphMap;
  title: string;
  description: string;
}) {
  return (
    <View style={[styles.glassPanel, styles.neumorphicOutset]} className="p-6 rounded-xl items-center">
      <View style={styles.neumorphicInset} className="w-14 h-14 rounded-full bg-slate-800 items-center justify-center mb-5">
        <MaterialIcons name={icon} size={28} color="#4edea3" />
      </View>
      <Text className="text-on-surface text-lg font-bold mb-2 text-center">
        {title}
      </Text>
      <Text className="text-on-surface-variant text-sm text-center leading-5">
        {description}
      </Text>
    </View>
  );
}

export default function OnboardingScreen() {
  const handleContinue = async () => {
    // Clear old session data for a fresh onboarding start
    await AsyncStorage.removeItem('routes_data');
    await AsyncStorage.removeItem('users_data');

    // We don't set hasOnboarded here because it's only set at the end of the 3-step setup.
    router.replace('/create-route?mode=morning&onboarding=true');
  };
  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 bg-background">
        <EmeraldGlow />

        <PeeroHeader />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 30, paddingBottom: 60 }}
          showsVerticalScrollIndicator={false}
        >
          <View className="items-center mt-6 mb-14">
            <Text className="text-4xl font-extrabold text-on-surface text-center leading-tight">
              Carpooling, <Text className="text-primary">Evolved.</Text>
            </Text>

            <Text className="text-on-surface-variant text-lg text-center mt-6 leading-7 max-w-[320px]">
              Experience the ethereal navigator. Streamline your daily commute with intelligent routes and transparent shared billing.
            </Text>

            <Pressable className="mt-8 rounded-xl overflow-hidden" onPress={handleContinue}>
              <LinearGradient
                colors={["#4edea3", "#10b981"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ctaButton}
              >
                <Text className="text-on-primary font-bold text-base mr-2">
                  Start Carpool Setup
                </Text>
                <MaterialIcons name="arrow-forward" size={20} color="#003824" />
              </LinearGradient>
            </Pressable>
          </View>

          <View className="gap-4 mb-14">
            <FeatureCard
              icon="alt-route"
              title="Setup Routes"
              description="Define your origin and destination with precision GPS mapping."
            />
            <FeatureCard
              icon="person-add"
              title="Add Riders"
              description="Invite colleagues and neighbors to your private commute circle."
            />
            <FeatureCard
              icon="edit-note"
              title="Log Daily"
              description="Tap to confirm rides. Our liquid tracking handles the rest."
            />
            <FeatureCard
              icon="payments"
              title="Monthly Bills"
              description="Automated cost splitting and transparent expense reporting."
            />
          </View>

          <View
            style={[styles.glassPanel, styles.neumorphicOutset]}
            className="rounded-xl overflow-hidden mb-14"
          >
            <View className="p-8">
              <View className="flex-row items-center self-start px-3 py-1 rounded-full bg-primary/10 mb-6">
                <View className="w-2 h-2 rounded-full bg-primary mr-2" />
                <Text className="text-primary text-[10px] font-bold uppercase tracking-[2px]">
                  Live Pulse
                </Text>
              </View>

              <Text className="text-3xl font-bold text-on-surface mb-4">
                The HUD Interface
              </Text>

              <Text className="text-on-surface-variant leading-6 mb-8">
                Designed like a high-end automotive display, our dashboard provides real-time traffic updates and driver ETA in a non-intrusive glass container.
              </Text>

              <View className="gap-4">
                <View className="flex-row items-center">
                  <MaterialIcons name="check-circle" size={20} color="#10b981" />
                  <Text className="text-on-surface text-sm font-medium ml-3">
                    Predictive Route Optimization
                  </Text>
                </View>

                <View className="flex-row items-center">
                  <MaterialIcons name="check-circle" size={20} color="#10b981" />
                  <Text className="text-on-surface text-sm font-medium ml-3">
                    Real-time Seat Availability
                  </Text>
                </View>
              </View>
            </View>

            <View className="relative h-72 bg-slate-900">
              <Image
                source={{
                  uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGw0vyveaKuqklaY2UdRoCu_BaNmelGZ4X8M2xhuzhiMT65wn1HT54gQmTyAnHlVwvfnogUnIlIaem_l0sceCDwUcyTdZDgXAVtmcizqr2h9zriU_N339HKG1Vs7p3eiz0m2F0SLQxrsOOLzMyUiHK4MLyUUWqofmhakWCbw4TlfYh2FFKz8BzCP8roNj0YUrRpLdO2PYPBlaKP6hOy8pXxYspVBB7QkvpjWDaoR1G5gEf_8W0U75IcaAnQB6Dd-u23qC4XDRuzCXZ",
                }}
                className="w-full h-full opacity-60"
                resizeMode="cover"
              />

              <View style={styles.imageOverlay} />

              <View
                style={[styles.glassPanel, styles.neumorphicOutset, styles.activeJourneyCard]}
                className="rounded-xl"
              >
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="text-[10px] uppercase tracking-[2px] text-primary font-bold">
                      Active Journey
                    </Text>
                    <Text className="text-sm font-bold text-on-surface mt-1">
                      ETA: 08:45 AM
                    </Text>
                  </View>

                  <View className="h-1 w-24 bg-slate-950/50 rounded-full overflow-hidden">
                    <View className="h-full w-2/3 bg-primary" />
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View className="items-center">
            <Text className="text-on-surface-variant text-sm mb-4">
              Already have a group?
            </Text>

            <Pressable
              style={[styles.glassPanel, styles.neumorphicOutset]}
              className="px-8 py-3 rounded-xl"
            >
              <Text className="text-on-surface font-semibold">
                Access Member Dashboard
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  glassPanel: {
    backgroundColor: "rgba(46, 52, 71, 0.4)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.05)",
  },
  neumorphicInset: {
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 10,
    shadowOffset: { width: 2, height: 2 },
    elevation: 6,
  },
  neumorphicOutset: {
    shadowColor: "#000",
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 4, height: 4 },
    elevation: 8,
  },
  ctaButton: {
    paddingHorizontal: 28,
    paddingVertical: 18,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },

  headerBlur: {
    backgroundColor: "rgba(15, 23, 42, 0.4)",
  },
  imageOverlay: {
    position: "absolute",
    inset: 0,
    backgroundColor: "rgba(12, 19, 36, 0.25)",
  },
  activeJourneyCard: {
    position: "absolute",
    left: 16,
    right: 16,
    bottom: 16,
    padding: 16,
  },
});