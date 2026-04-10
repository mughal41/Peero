import React from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import PeeroHeader from "../components/PeeroHeader";
import EmeraldGlow from "../components/EmeraldGlow";
import GlowOrb from "../components/GlowOrb";

const USERS_KEY = 'users_data';

export default function PassengerDetailScreen() {
  const { id } = useLocalSearchParams();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const loadUser = async () => {
      const data = await AsyncStorage.getItem(USERS_KEY);
      const users = data ? JSON.parse(data) : [];
      const foundUser = users.find((u: any) => u.id === id);
      setUser(foundUser);
    };
    loadUser();
  }, [id]);

  if (!user) return null;

  const avatarSource = user.avatar?.uri 
    ? user.avatar 
    : (typeof user.avatar === 'number' ? user.avatar : { uri: user.avatar });

  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* Custom Header */}
      <PeeroHeader showBack brandingOnRight />

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="px-6 pt-6 mb-2">
          <Text className="text-3xl font-extrabold text-on-surface tracking-tight">Passenger Detail</Text>
        </View>

        {/* Profile Hero */}

        <LinearGradient
          colors={['rgba(12, 19, 36, 0)', 'rgba(7, 13, 31, 0.8)']}
          className="pt-12 pb-8 items-center"
        >
          <View className="relative">
            <View className="absolute -inset-8 bg-primary/20 rounded-full" style={{ filter: 'blur(34px)' } as any} />
            <LinearGradient
              colors={["#4edea3", "#10b981"]}
              className="w-44 h-44 p-1"
              style={{ transform: [{ rotate: '-3deg' }], borderRadius: 48, overflow: 'hidden' }}
            >
              <BlurView 
                intensity={30}
                tint="dark"
                className="w-full h-full rounded-[44px] overflow-hidden border-4 border-surface bg-slate-900/40"
                style={{ transform: [{ rotate: '3deg' }] }}
              >
                <Image 
                  source={avatarSource} 
                  className="w-full h-full"
                  resizeMode="cover"
                  style={{ width: "100%", height: "100%" }}
                />
              </BlurView>
            </LinearGradient>
            
            {user.verified && (
              <View className="absolute -bottom-2 -right-2 bg-primary rounded-2xl p-2 border-4 border-background">
                <MaterialIcons name="verified" size={24} color="#003824" />
              </View>
            )}
          </View>

          <View className="mt-10 items-center px-6">
            <Text className="text-4xl font-black text-on-surface text-center tracking-tighter">
              {user.fullName}
            </Text>
            <View className="flex-row items-center gap-2 mt-3 px-5 py-2 rounded-2xl bg-primary/10 border border-primary/20">
              <MaterialIcons name="near-me" size={16} color="#4edea3" />
              <Text className="text-sm font-bold text-primary uppercase tracking-[2px]">
                {user.designation}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* Info Cards */}
        <View className="px-6 gap-y-6 pb-32">
          {/* Trip Configuration Section */}
          <View>
            <Text className="text-[10px] font-black text-on-surface-variant uppercase tracking-[3px] mb-4 ml-1 opacity-50">
              Trip Configuration
            </Text>
            
            <BlurView intensity={95} tint="dark" className="rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl">
              <View className="p-6 bg-slate-900/60 relative overflow-hidden">
                <GlowOrb color="#4edea3" size={120} style={{ top: -40, right: -40 }} opacity={0.1} />
                <View className="flex-row items-center justify-between mb-6">
                  <View className="flex-row items-center gap-4">
                    <View className="w-12 h-12 rounded-2xl bg-primary/10 items-center justify-center">
                      <MaterialIcons name="payments" size={24} color="#4edea3" />
                    </View>
                    <View>
                      <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest opacity-60">Fare Weight</Text>
                      <Text className="text-lg font-black text-white">{user.fareWeightage} Share</Text>
                    </View>
                  </View>
                </View>

                <View className="h-[1px] bg-white/5 w-full mb-6" />

                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-4">
                    <View className="w-12 h-12 rounded-2xl bg-blue-500/10 items-center justify-center">
                      <MaterialIcons name="event-available" size={24} color="#60a5fa" />
                    </View>
                    <View>
                      <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest opacity-60">Account Status</Text>
                      <Text className="text-lg font-black text-white">{user.active ? "Active Member" : "Paused"}</Text>
                    </View>
                  </View>
                </View>
              </View>
            </BlurView>
          </View>

          {/* Security & Verification Section */}
          {/*<View>*/}
          {/*  <View className="bg-surface-container-low/50 rounded-[32px] p-6 border border-dashed border-white/10">*/}
          {/*    <View className="flex-row items-center gap-4">*/}
          {/*      <View className="w-10 h-10 rounded-full bg-emerald-500/20 items-center justify-center">*/}
          {/*        <MaterialIcons name="shield" size={20} color="#4edea3" />*/}
          {/*      </View>*/}
          {/*      <Text className="flex-1 text-[11px] font-medium text-on-surface-variant leading-4">*/}
          {/*        This passenger is verified by Peero Core. Their trip contributions are secured and calculated automatically.*/}
          {/*      </Text>*/}
          {/*    </View>*/}
          {/*  </View>*/}
          {/*</View>*/}
        </View>
      </ScrollView>

      {/* Footer Action */}
      <BlurView intensity={30} tint="dark" className="absolute bottom-0 left-0 right-0 p-12 pb-10 border-t border-white/5">
        <TouchableOpacity 
          activeOpacity={0.9}
          className="w-full bg-primary py-3 rounded-3xl flex-row items-center justify-center gap-3 border border-primary/20"
          onPress={() => router.push({ pathname: '/edit-passenger', params: { id: user.id } })}
        >
          <MaterialIcons name="edit" size={20} color="#003824" />
          <Text className="text-on-primary font-black text-lg tracking-widest uppercase">Update Profile</Text>
        </TouchableOpacity>
      </BlurView>
    </SafeAreaView>
  );
}
