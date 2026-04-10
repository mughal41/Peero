import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Animated,
  Easing,
  Image,
  ImageBackground,
  StyleSheet,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import GlowOrb from "../components/GlowOrb";

export default function SplashScreen() {
  const progressAnim = useRef(new Animated.Value(0)).current;
  const [percentText, setPercentText] = useState(0);

  useEffect(() => {
    // Animate the progress bar from 0 to 100% over 3 seconds
    Animated.timing(progressAnim, {
      toValue: 1,
      duration: 3000,
      easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      useNativeDriver: false,
    }).start();

    // Update percentage text
    const listener = progressAnim.addListener(({ value }) => {
      setPercentText(Math.round(value * 100));
    });

    const checkAppState = async () => {
      try {
        const hasOnboarded = await AsyncStorage.getItem('hasOnboarded');

        setTimeout(() => {
          if (hasOnboarded === 'true') {
            router.replace('/(tabs)');
          } else {
            router.replace('/OnboardingScreen');
          }
        }, 3500);
      } catch (error) {
        router.replace('/OnboardingScreen');
      }
    };

    checkAppState();

    return () => {
      progressAnim.removeListener(listener);
    };
  }, []);

  const statusMessages = ['Initializing Core...', 'Loading Modules...', 'Syncing Commute Data...', 'Almost Ready...'];
  const statusIndex = Math.min(Math.floor(percentText / 28), statusMessages.length - 1);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <SafeAreaView className="flex-1 bg-background">
      <View className="flex-1 bg-background overflow-hidden">
        <ImageBackground
          source={{
            uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuD8VJYgqyfQpJDzzftMVCQUOzeJuIQgN33tnMWxFP90SkqdDum4gX-WdmX-8sO-oDuV1ToFJOcTdhS47er0m0pJqPdKp3qm5dQL12dHlmnDhIs8eoRFbm0jJt4RVKx8TS-86XwZFts3zbq5yGKggZ-ymfh2EKkrsf4uhnrKHAluD2ndCRennYvY7jYkdgcw-9oAkrwrKvj1w9KXkSTv1uOXCPmBGEJKmyOIJa0sST-uLqe5ydPJD_L6XaCBGvBa9afR9izS1_KPNFJ3",
          }}
          resizeMode="cover"
          style={StyleSheet.absoluteFillObject}
          imageStyle={{ opacity: 0.2, transform: [{ scale: 1.1 }] }}
        />

        <GlowOrb color="rgba(78, 222, 163, 1)" size={350} opacity={0.35} blur={80} style={{ bottom: -100, left: -100 }} />
        <GlowOrb color="rgba(78, 222, 163, 1)" size={300} opacity={0.25} blur={60} style={{ top: -80, right: -80 }} />

        <View className="flex-1 items-center justify-center px-4">
          <View className="items-center">
            <View className="relative items-center justify-center mb-10">
              <View style={styles.logoOuterGlow} />
              <View
                style={[styles.glassTile, styles.neumorphicGlow]}
                className="w-40 h-40 rounded-[40px] items-center justify-center overflow-hidden"
              >
                <Image
                  source={require("../assets/images/icon.png")}
                  resizeMode="cover"
                  style={{ width: "100%", height: "100%" }}
                />
              </View>
            </View>

            <View className="items-center">

              <Text className="text-on-surface-variant text-sm uppercase tracking-[3px] mt-2 opacity-60">
                The Carpool Manager
              </Text>
            </View>
          </View>
        </View>

        <View className="absolute bottom-16 left-0 right-0 px-8 items-center">
          <Text className="text-primary text-sm font-medium mb-6">
            {statusMessages[statusIndex]}
          </Text>

          <View className="w-full max-w-xs">
            <View className="h-[3px] w-full rounded-full bg-slate-950/50 overflow-hidden">
              <Animated.View style={[styles.progressBar, { width: progressWidth }]}>
                <View style={styles.progressTip} />
              </Animated.View>
            </View>

            <View className="mt-4 flex-row justify-between opacity-40">
              <Text className="text-[10px] uppercase text-on-surface-variant tracking-tight">
                System Hub: Active
              </Text>
              <Text className="text-[10px] uppercase text-on-surface-variant tracking-tight">
                {percentText}%
              </Text>
            </View>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  glassTile: {
    backgroundColor: "rgba(46, 52, 71, 0.4)",
    borderWidth: 1,
    borderColor: "rgba(60, 74, 66, 0.15)",
  },
  neumorphicGlow: {
    elevation: 12,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.45,
        shadowRadius: 12,
        shadowOffset: { width: 4, height: 4 },
      },
      web: {
        // @ts-ignore
        boxShadow: "4px 4px 12px rgba(0, 0, 0, 0.45)",
      }
    })
  },
  logoOuterGlow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 999,
    backgroundColor: "rgba(78, 222, 163, 0.05)",
    ...Platform.select({
      ios: {
        shadowColor: "#4edea3",
        shadowOpacity: 0.2,
        shadowRadius: 30,
        shadowOffset: { width: 0, height: 0 },
      },
      web: {
        // @ts-ignore
        boxShadow: "0px 0px 30px rgba(78, 222, 163, 0.2)",
      }
    })
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#4edea3',
    borderRadius: 999,
    position: 'relative',
  },
  progressTip: {
    position: "absolute",
    right: -4,
    top: -3,
    width: 9,
    height: 9,
    borderRadius: 999,
    backgroundColor: "#4edea3",
    shadowColor: "#4edea3",
    shadowOpacity: 0.9,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 5,
  },
});