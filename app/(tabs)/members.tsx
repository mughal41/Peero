import React from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Pressable,
  Alert,
  Platform,
} from "react-native";
import { useEffect, useState } from 'react';
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomAlert from "../../components/CustomAlert";
import PeeroHeader from "../../components/PeeroHeader";
import EmeraldGlow from "../../components/EmeraldGlow";
import GlowOrb from "../../components/GlowOrb";

const USERS_KEY = 'users_data';

export default function MembersScreen() {
    const [users, setUsers] = useState<any[]>([]);
    const [isAlertVisible, setIsAlertVisible] = useState(false);

  const loadUsers = async () => {
    try {
      const data = await AsyncStorage.getItem(USERS_KEY);
      const parsed = data ? JSON.parse(data) : [];
      setUsers(parsed);
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadUsers();
    }, [])
  );

  const handleClearAll = () => {
    setIsAlertVisible(true);
  };

  const confirmClearAll = async () => {
    await AsyncStorage.clear();
    setIsAlertVisible(false);
    loadUsers();
  };

  const handleUserPress = (user: any) => {
    router.push({
        pathname: "/passenger-detail",
        params: { id: user.id }
    });
  };
  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* Header */}
      <PeeroHeader
        rightContent={
          <View className="flex-row items-center gap-2">
            <TouchableOpacity 
              className="w-10 h-10 items-center justify-center rounded-xl bg-red-500/10 z-50"
              onPress={handleClearAll}
            >
              <MaterialIcons name="delete-sweep" size={24} color="#ffb4ab" />
            </TouchableOpacity>
            <TouchableOpacity className="w-10 h-10 items-center justify-center rounded-xl bg-emerald-500/10">
              <MaterialIcons name="notifications" size={24} color="#4edea3" />
            </TouchableOpacity>
          </View>
        }
      />

      <ScrollView 
        className="flex-1 px-6 pt-6" 
        contentContainerStyle={{ paddingBottom: 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Section Header */}
        <View className="mb-8">
          <Text className="text-3xl font-extrabold text-on-surface tracking-tight">Members</Text>
          <Text className="text-on-surface-variant text-sm font-medium mt-1">Manage passenger weights and group eligibility.</Text>
        </View>

        {/* Member Cards */}
        <View className="gap-y-4">
          {users.length === 0 ? (
            <BlurView intensity={95} tint="dark" className="rounded-[2.2rem] overflow-hidden border border-dashed border-white/10 mt-16">
              <View className="p-8 bg-slate-900/60 items-center justify-center relative overflow-hidden">
                <GlowOrb color="#4edea3" size={120} style={{ top: -40, right: -40 }} opacity={0.1} />
                <View className="w-24 h-24 rounded-2xl bg-white/5 items-center justify-center mb-8 border border-white/10">
                  <MaterialIcons name="group-add" size={48} color="#4edea3" />
                </View>
                <Text className="text-2xl font-black text-white text-center mb-2 tracking-tight">
                  No Members Yet
                </Text>
                <Text className="text-on-surface-variant text-center mb-8 leading-5 px-4 opacity-70">
                  Your commute circle is empty. Add your first passenger to start tracking trip weights and shared costs.
                </Text>
                <TouchableOpacity 
                  activeOpacity={0.8}
                  className="bg-primary px-8 py-4 rounded-2xl"
                  onPress={() => router.push('/add-passenger')}
                >
                  <Text className="text-on-primary font-black uppercase tracking-widest text-xs">
                    Add First Member
                  </Text>
                </TouchableOpacity>
              </View>
            </BlurView>
          ) : (
            users.map((member) => (
            <BlurView
              key={member.id}
              intensity={95}
              tint="dark"
              className="rounded-[1.5rem] overflow-hidden border border-white/10"
            >
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => handleUserPress(member)}
                className={`p-5 bg-slate-900/60 ${
                  member.pending ? "opacity-70" : ""
                }`}
              >
                <View className="flex-row justify-between items-start mb-4">
                  <View className="flex-row gap-4">
                    <View className="relative">
                      <View
                        className={`w-14 h-14 rounded-2xl overflow-hidden border-2 ${
                          member.active ? "border-primary/30" : "border-primary/10"
                        } bg-slate-800 items-center justify-center`}
                      >
                        {member.avatar ? (
                          <Image 
                            source={member.avatar?.uri ? member.avatar : (typeof member.avatar === 'number' ? member.avatar : { uri: member.avatar })} 
                            className={`w-full h-full ${!member.active && "grayscale opacity-60"}`} 
                            resizeMode="cover"
                            style={{ width: "100%", height: "100%" }}
                          />
                        ) : (
                          <MaterialIcons name="person-add" size={24} color="#bbcabf" />
                        )}
                      </View>
                      {member.verified && (
                        <View className="absolute -bottom-1 -right-1 bg-primary rounded-full p-0.5">
                          <MaterialIcons name="check-circle" size={14} color="#003824" />
                        </View>
                      )}
                    </View>
                    <View>
                      <Text className={`text-lg font-bold text-white ${member.pending && "italic opacity-60"}`}>
                        {member.fullName}
                      </Text>
                      <View className="flex-row items-center gap-1.5 mt-1">
                        <MaterialIcons name="location-on" size={14} color="#4edea3" />
                        <Text className="text-[10px] font-semibold text-on-surface-variant tracking-wide uppercase">
                          {member.designation}
                        </Text>
                      </View>
                    </View>
                  </View>
                  <View className="bg-emerald-500/10 px-2.5 py-1 rounded-full border border-primary/20">
                    <Text className="text-primary text-[10px] font-bold tracking-widest uppercase">
                      {member.pending ? "Pending" : "Joined"}
                    </Text>
                  </View>
                </View>

                {member.pending ? (
                  <View className="pt-4 border-t border-white/5">
                    <TouchableOpacity className="w-full py-2 items-center">
                      <Text className="text-xs font-bold text-primary tracking-widest uppercase">Resend Link</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View className="flex-row items-center justify-between pt-4 border-t border-white/5">
                    <View>
                      <Text className="text-[10px] font-bold text-on-surface-variant tracking-wider uppercase mb-1">
                        Trip Weight
                      </Text>
                      <Text className={`text-sm font-bold ${member.active ? "text-primary" : "text-on-secondary-container"}`}>
                        {member.fareWeightage}
                      </Text>
                    </View>

                    <Pressable className="w-14 h-8 rounded-full bg-slate-950/50 p-1 justify-center border border-white/5">
                      <View
                        className={`w-6 h-6 rounded-full ${
                          member.active ? "bg-primary self-end" : "bg-surface-bright/50 self-start"
                        }`}
                      />
                    </Pressable>
                  </View>
                )}
              </TouchableOpacity>
            </BlurView>
          )))}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        activeOpacity={0.8}
        className="absolute bottom-28 right-6 w-14 h-14 rounded-2xl bg-primary items-center justify-center z-50"
        onPress={() => {
          router.push('/add-passenger');
        }}
      >
        <LinearGradient
          colors={["#4edea3", "#10b981"]}
          style={{ width: "100%", height: "100%", borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}
        >
          <MaterialIcons name="person-add" size={30} color="#003824" />
        </LinearGradient>
      </TouchableOpacity>

      <CustomAlert 
        visible={isAlertVisible}
        title="Reset App Data"
        description="Are you sure you want to clear all passengers? This cannot be undone."
        confirmText="Yes, Reset"
        cancelText="Cancel"
        onConfirm={confirmClearAll}
        onCancel={() => setIsAlertVisible(false)}
        type="error"
      />
    </SafeAreaView>
  );
}
