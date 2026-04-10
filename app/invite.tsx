import React from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import PeeroHeader from "../components/PeeroHeader";
import EmeraldGlow from "../components/EmeraldGlow";

const { width } = Dimensions.get("window");

export default function InviteScreen() {
  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* TopAppBar */}
      <PeeroHeader showBack />

      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
        {/* Hero Section */}
        <View className="items-center mb-8">
          <Text className="text-3xl font-extrabold text-white tracking-tight">Invite Members</Text>
          <Text className="text-on-surface-variant text-sm font-medium mt-1 text-center px-12">
            Scan to join the "Morning Commute Elite" carpool group.
          </Text>
        </View>

        {/* QR Card Container */}
        <View className="items-center mb-10">
          <View className="relative w-[300px] aspect-square rounded-[48px] overflow-hidden bg-primary/5 p-8 border border-primary/20 items-center justify-center">
            {/* Background Glow */}
            <View className="absolute inset-0 bg-primary/5 blur-[80px]" />
            
            {/* QR Placeholder */}
            <View className="bg-on-surface p-4 rounded-[40px] items-center justify-center relative overflow-hidden">
               <MaterialIcons name="qr-code-2" size={180} color="#0c1324" />
               <View className="absolute inset-0 items-center justify-center">
                  <View className="bg-primary p-2 rounded-xl border-2 border-on-surface">
                    <MaterialIcons name="directions-car" size={24} color="#003824" />
                  </View>
               </View>
            </View>

            <View className="mt-6 flex-row items-center gap-2">
              <View className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <Text className="text-primary text-[10px] font-bold uppercase tracking-widest">
                ACTIVE INVITATION LINK
              </Text>
            </View>
          </View>
        </View>

        {/* Action Grid */}
        <View className="gap-y-4 pb-24">
          <TouchableOpacity className="w-full bg-primary py-5 rounded-[24px] flex-row items-center justify-center gap-3 border border-primary/20">
            <MaterialIcons name="share" size={20} color="#003824" />
            <Text className="text-on-primary font-bold text-lg">Share via WhatsApp</Text>
          </TouchableOpacity>

          <View className="flex-row gap-4">
            <TouchableOpacity className="flex-1 bg-slate-900/60 p-6 rounded-[24px] border border-white/10 items-center">
              <View className="w-12 h-12 rounded-full bg-slate-950/50 items-center justify-center mb-3">
                <MaterialIcons name="content-copy" size={20} color="#4edea3" />
              </View>
              <Text className="text-xs font-semibold text-white">Copy Link</Text>
            </TouchableOpacity>

            <TouchableOpacity className="flex-1 bg-slate-900/60 p-6 rounded-[24px] border border-white/10 items-center">
              <View className="w-12 h-12 rounded-full bg-slate-950/50 items-center justify-center mb-3">
                <MaterialIcons name="more-horiz" size={20} color="#4edea3" />
              </View>
              <Text className="text-xs font-semibold text-white">More</Text>
            </TouchableOpacity>
          </View>

          {/* Group Stats */}
          <View className="bg-slate-900/60 p-5 rounded-[24px] flex-row items-center justify-between mt-2 border border-white/10">
            <View className="flex-row items-center gap-4">
              <View className="flex-row -space-x-3">
                <View className="w-8 h-8 rounded-full bg-primary items-center justify-center border-2 border-surface flex items-center justify-center overflow-hidden">
                   <Text className="text-[10px] font-bold">MC</Text>
                </View>
                <View className="w-8 h-8 rounded-full bg-emerald-600 items-center justify-center border-2 border-surface flex items-center justify-center overflow-hidden">
                   <Text className="text-[10px] font-bold">SJ</Text>
                </View>
                <View className="w-8 h-8 rounded-full bg-slate-800 items-center justify-center border-2 border-surface">
                  <Text className="text-[10px] font-bold text-primary">+8</Text>
                </View>
              </View>
              <View>
                <Text className="text-sm font-bold text-white">12 Members</Text>
                <Text className="text-[10px] text-on-surface-variant uppercase tracking-widest mt-1">Capacity: 15</Text>
              </View>
            </View>
            <View className="p-2 rounded-xl bg-slate-950/50 border border-primary/20">
              <MaterialIcons name="group" size={20} color="#4edea3" />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
