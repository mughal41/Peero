import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  ActivityIndicator,
  Platform
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { router, useFocusEffect } from "expo-router";
import { getRoutes } from "../lib/storage";
import PeeroHeader from "../components/PeeroHeader";
import EmeraldGlow from "../components/EmeraldGlow";
import GlowOrb from "../components/GlowOrb";



const { width } = Dimensions.get("window");

export default function RoutesScreen() {
  const [activeTab, setActiveTab] = useState<'morning' | 'evening'>('morning');
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRoutes = useCallback(async () => {
    setLoading(true);
    try {
      const allRoutes = await getRoutes();
      const filteredRoutes = allRoutes.filter((r: any) => r.mode === activeTab);
      setRoutes(filteredRoutes);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [activeTab]);

  useFocusEffect(
    useCallback(() => {
      fetchRoutes();
    }, [fetchRoutes])
  );

  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* TopAppBar */}
      <PeeroHeader showBack />

      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-8">
          <Text className="text-3xl font-extrabold text-on-surface tracking-tight">Manage Routes</Text>
          <Text className="text-on-surface-variant text-sm font-medium mt-1">Design and optimize your daily commuting loops.</Text>
        </View>

        {/* Tab Switcher */}
        <BlurView intensity={95} tint="dark" className="rounded-2xl overflow-hidden border border-white/10 mb-10">
          <View className="p-1.5 flex-row bg-slate-900/60">
            <TouchableOpacity 
              onPress={() => setActiveTab('morning')}
              className={`flex-1 py-3.5 items-center rounded-xl ${activeTab === 'morning' ? 'bg-primary' : ''}`}
            >
              <Text className={`${activeTab === 'morning' ? 'text-on-primary' : 'text-on-surface-variant'} text-sm font-bold`}>Morning List</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => setActiveTab('evening')}
              className={`flex-1 py-3.5 items-center rounded-xl ${activeTab === 'evening' ? 'bg-primary' : ''}`}
            >
              <Text className={`${activeTab === 'evening' ? 'text-on-primary' : 'text-on-surface-variant'} text-sm font-bold`}>Evening List</Text>
            </TouchableOpacity>
          </View>
        </BlurView>

        {/* Routes List */}
        <View className="gap-y-6 pb-24">
          {loading ? (
            <ActivityIndicator size="large" color="#4edea3" className="mt-10" />
          ) : routes.length > 0 ? (
            routes.map((route) => (
              <BlurView key={route.id} intensity={95} tint="dark" className="rounded-[2.2rem] overflow-hidden border border-white/10">
                <TouchableOpacity
                  onPress={() => router.push(`/edit-route?id=${route.id}`)}
                  activeOpacity={0.9}
                  className="p-6 bg-slate-900/60 relative overflow-hidden"
                >
                  <GlowOrb color="#4edea3" size={140} style={{ top: -70, right: -70 }} />
                  <View className="flex-row justify-between items-start mb-6">
                    <View>
                      <Text className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${route.active !== false ? "text-primary" : "text-on-surface-variant/60"}`}>
                        {route.active !== false ? "Active Route" : "Secondary Route"}
                      </Text>
                      <Text className="text-xl font-bold text-white">{route.name}</Text>
                      <View className="flex-row items-center gap-2 mt-1">
                        <MaterialIcons name="schedule" size={14} color="#bbcabf" />
                        <Text className="text-xs font-semibold text-on-surface-variant">Starts {route.time || "08:00 AM"}</Text>
                      </View>
                    </View>
                    <View className="bg-slate-950/50 px-4 py-2 rounded-2xl border border-white/5 items-center">
                      <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">Distance</Text>
                      <Text className="text-lg font-black text-primary">{route.distance || '0'}<Text className="text-xs ml-0.5 opacity-60">KM</Text></Text>
                    </View>
                  </View>

                  {/* Progress Indicator */}
                  <View className="mt-8 mb-4">
                    <ScrollView 
                        horizontal 
                        showsHorizontalScrollIndicator={false} 
                    >
                      <View className="flex-row items-start relative px-2 py-2">
                         <View 
                           className="absolute top-[14px] h-[3px] bg-primary/20 z-0 rounded-full" 
                           style={{ 
                             left: 40, 
                             width: Math.max(0, (route.stops?.length - 1) * 80) 
                           }} 
                         />
                         
                         {(route.stops && route.stops.length > 0 ? route.stops : []).map((hub: string, idx: number) => (
                              <View key={idx} className="items-center z-10" style={{ width: 72, marginRight: idx < route.stops.length - 1 ? 8 : 0 }}>
                                  <View className="w-4 h-4 rounded-full border-4 border-surface bg-primary mb-3" />
                                  <Text 
                                      className="text-[9px] font-bold tracking-[1px] text-on-surface-variant uppercase text-center leading-[14px]"
                                      numberOfLines={2}
                                  >
                                      {hub}
                                  </Text>
                              </View>
                          ))}
                      </View>
                    </ScrollView>
                  </View>
                </TouchableOpacity>
              </BlurView>
            ))
          ) : (
            <BlurView intensity={95} tint="dark" className="rounded-[2.2rem] overflow-hidden border border-dashed border-white/10 mt-4">
              <View className="p-8 bg-slate-900/60 items-center justify-center relative overflow-hidden">
                <GlowOrb color="#ffffff" size={140} style={{ top: -70, right: -70 }} opacity={0.05} />
                <View className="w-16 h-16 rounded-2xl bg-white/5 items-center justify-center mb-4 border border-white/10">
                  <MaterialIcons name="route" size={30} color="#bbcabf" />
                </View>
                <Text className="text-white font-bold text-lg">No {activeTab} routes yet</Text>
                <Text className="text-on-surface-variant text-xs mt-2 text-center px-8 opacity-60 leading-relaxed">
                  Click the + button below to create your first {activeTab} commute route.
                </Text>
              </View>
            </BlurView>
          )}
        </View>
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity
        onPress={() => router.push(`/create-route?mode=${activeTab}`)}
        activeOpacity={0.8}
        className="absolute bottom-10 right-6 w-16 h-16 rounded-2xl bg-primary items-center justify-center"
      >
        <LinearGradient
          colors={["#4edea3", "#10b981"]}
          style={{ width: "100%", height: "100%", borderRadius: 16, alignItems: 'center', justifyContent: 'center' }}
        >
          <MaterialIcons name="add" size={32} color="#003824" />
        </LinearGradient>
      </TouchableOpacity>
    </SafeAreaView>
  );
}
