import React from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";

import { getAttendance, getHistory, getUsers, getRoutes } from "../../lib/storage";
import { useFocusEffect } from "expo-router";
import EmeraldGlow from "../../components/EmeraldGlow";
import GlowOrb from "../../components/GlowOrb";
import PeeroHeader from "../../components/PeeroHeader";

export default function HistoryScreen() {
  const [baseDate, setBaseDate] = React.useState(new Date());
  const [selectedDateKey, setSelectedDateKey] = React.useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = React.useState<Record<string, any>>({});
  const [historyData, setHistoryData] = React.useState<any[]>([]);
  const [users, setUsers] = React.useState<any[]>([]);
  const [routesMap, setRoutesMap] = React.useState<Record<string, any>>({});
  
  const generateLast7Days = () => {
    const result = [];
    const loopDate = new Date(baseDate);
    for (let i = 6; i >= 0; i--) {
      const d = new Date(loopDate);
      d.setDate(loopDate.getDate() - i);
      const isoKey = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase().substring(0, 2);
      result.push({
        key: isoKey,
        day: dayName,
        date: d.getDate(),
        fullDate: d
      });
    }
    return result;
  };
  
  const calendarDays = generateLast7Days();

  const shiftWeek = (offsetDays: number) => {
    setBaseDate(prev => {
        const d = new Date(prev);
        d.setDate(d.getDate() + offsetDays);
        return d;
    });
  };

  const isCurrentWeek = () => {
    const now = new Date();
    return baseDate.toDateString() === now.toDateString();
  };

  const hydrateData = React.useCallback(async () => {
    const att = await getAttendance();
    const hist = await getHistory();
    const usrs = await getUsers();
    const rts = await getRoutes();
    
    setAttendanceData(att);
    setHistoryData(hist);
    setUsers(usrs);
    
    const rMap: Record<string, any> = {};
    rts.forEach((r: any) => { rMap[r.id] = r; });
    setRoutesMap(rMap);
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      hydrateData();
    }, [hydrateData])
  );

  const selectedLog = attendanceData[selectedDateKey];
  const selectedHistEntry = historyData.find(h => h.date === selectedDateKey);
  const selectedFullDate = new Date(selectedDateKey);
  
  // Build timeline from selectedLog
  const timelineItems = React.useMemo(() => {
    if (!selectedLog || !users.length) return [];
    
    // We get the active weight for the whole trip
    let activeWeight = 0;
    users.forEach(u => {
        if (selectedLog.presence[u.id] === 'full') {
            activeWeight += u.fareWeightage === 'Half' ? 0.5 : 1.0;
        }
    });

    const mRoute = routesMap[selectedLog.routes.m];
    const eRoute = routesMap[selectedLog.routes.e];
    const totalDist = (parseFloat(mRoute?.distance || "0") + parseFloat(eRoute?.distance || "0"));
    const totalCost = (totalDist / selectedLog.avg) * selectedLog.fuel;
    
    const baseShare = activeWeight > 0 ? (totalCost / activeWeight) : 0;

    const items: any[] = [];
    users.filter(u => selectedLog.presence[u.id] === 'full').forEach(u => {
        const weight = u.fareWeightage === 'Half' ? 0.5 : 1.0;
        const userShare = Math.round(baseShare * weight);
        items.push({
            id: u.id,
            passenger: u.fullName,
            avatar: u.avatar,
            type: "Commute Complete",
            time: new Date(selectedLog.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            amount: `Rs. ${userShare}`,
            weightLabel: weight === 0.5 ? 'HALF FARE' : 'FULL FARE'
        });
    });
    return items;
  }, [selectedLog, users, routesMap]);
  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* TopAppBar */}
      <PeeroHeader
        rightIcon="assessment"
        onRightPress={() => router.push('/monthly_billing')}
      />

      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 180 }} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View className="mb-4">
          <Text className="text-3xl font-extrabold text-on-surface tracking-tight">Trip History</Text>
          <Text className="text-on-surface-variant text-sm font-medium mt-1">Review activity and manage past commutes.</Text>
        </View>

        {/* 7-Day Calendar Strip */}
        <BlurView intensity={95} tint="dark" className="rounded-[2.2rem] overflow-hidden border border-white/10 shadow-2xl mb-8">
          <View className="p-4 bg-slate-900/60 relative overflow-hidden">
                <GlowOrb color="#4edea3" size={120} style={{ top: -40, right: -40 }} opacity={0.05} />
            <View className="flex-row justify-between items-center mb-4 px-2">
              <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
                  Week ending {baseDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </Text>
              <View className="flex-row items-center gap-2">
                  <TouchableOpacity onPress={() => shiftWeek(-7)} className="p-1 bg-white/5 rounded-full border border-white/5">
                      <MaterialIcons name="chevron-left" size={20} color="#4edea3" />
                  </TouchableOpacity>
                  <TouchableOpacity disabled={isCurrentWeek()} onPress={() => { setBaseDate(new Date()); setSelectedDateKey(new Date().toISOString().split('T')[0]); }} className={`p-1 rounded-full border border-white/5 ${isCurrentWeek() ? 'opacity-20 bg-transparent' : 'bg-white/5'}`}>
                      <MaterialIcons name="today" size={16} color="#4edea3" />
                  </TouchableOpacity>
                  <TouchableOpacity disabled={isCurrentWeek()} onPress={() => shiftWeek(7)} className={`p-1 rounded-full border border-white/5 ${isCurrentWeek() ? 'opacity-20 bg-transparent' : 'bg-white/5'}`}>
                      <MaterialIcons name="chevron-right" size={20} color="#4edea3" />
                  </TouchableOpacity>
              </View>
            </View>

            <View className="flex-row justify-between">
            {calendarDays.map((item, idx) => {
              const isActive = item.key === selectedDateKey;
              const hasLog = !!attendanceData[item.key];
              
              return (
                  <TouchableOpacity 
                      key={item.key} 
                      className="items-center"
                      onPress={() => setSelectedDateKey(item.key)}
                  >
                    <Text className={`text-[10px] font-bold mb-2 ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}>{item.day}</Text>
                    <View
                      className={`w-10 h-14 rounded-2xl items-center justify-center ${
                        isActive
                          ? "bg-primary border border-primary/20"
                          : hasLog
                          ? "bg-white/5 border border-primary/20"
                          : "bg-transparent opacity-40"
                      }`}
                    >
                      <Text className={`text-sm font-bold ${isActive ? "text-on-primary" : "text-on-surface"}`}>
                        {item.date}
                      </Text>
                      {hasLog && (
                        <View className={`w-1 h-1 rounded-full ${isActive ? 'bg-background' : 'bg-primary'} mt-1`} />
                      )}
                    </View>
                  </TouchableOpacity>
              );
            })}
            </View>
          </View>
        </BlurView>

        {/* Selected Day Stats Card */}
        {selectedLog ? (
            <>
                <BlurView intensity={95} tint="dark" className="rounded-[2.2rem] overflow-hidden border border-white/10 shadow-2xl mb-8">
                  <View className="p-6 bg-slate-900/60 relative overflow-hidden">
                    <GlowOrb color="#4edea3" size={140} style={{ top: -70, right: -70 }} />
                    
                    <View className="flex-row justify-between items-start mb-6">
                      <View>
                        <Text className="text-[10px] font-bold text-primary tracking-widest uppercase mb-1">Active Record</Text>
                        <Text className="text-2xl font-black text-white">{selectedFullDate.toLocaleDateString('en-US', { weekday: 'long' })}, {selectedFullDate.getDate()}</Text>
                        <Text className="text-xs font-bold text-on-surface-variant mt-1 opacity-70">
                            {selectedHistEntry?.morningRoute} & {selectedHistEntry?.eveningRoute}
                        </Text>
                      </View>
                      <View className="h-10 px-4 bg-emerald-500/10 rounded-xl items-center justify-center border border-primary/20">
                        <Text className="text-primary font-bold text-xs">{timelineItems.length} RIDERS</Text>
                      </View>
                    </View>

                    <View className="flex-row gap-3 mb-4">
                      <View className="flex-1 bg-slate-950/50 p-4 rounded-2xl border border-white/5">
                        <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Fuel Price</Text>
                        <Text className="text-xl font-bold text-primary">{selectedLog.fuel}<Text className="text-xs ml-1 text-on-surface-variant">PKR</Text></Text>
                      </View>
                      <View className="flex-1 bg-slate-950/50 p-4 rounded-2xl border border-white/5">
                        <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider mb-2">Distance</Text>
                        <Text className="text-xl font-bold text-primary">{selectedHistEntry?.totalKm || 0}<Text className="text-xs ml-1 text-on-surface-variant">KM</Text></Text>
                      </View>
                    </View>
                    <View className="w-full bg-slate-950/50 p-4 rounded-2xl border border-white/5 flex-row justify-between items-center">
                        <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">Estimated Recovery</Text>
                        <Text className="text-xl font-black text-primary border-b border-primary/30">Rs. {selectedHistEntry?.totalFare || 0}</Text>
                    </View>
                  </View>
                </BlurView>

                {/* Detailed List */}
                <View className="gap-y-4 pb-24">
                  <Text className="text-sm font-bold text-on-surface-variant tracking-widest uppercase mb-2">Trip Timeline</Text>
                  
                  {timelineItems.map((item) => (
                    <BlurView key={item.id} intensity={95} tint="dark" className="rounded-[1.5rem] overflow-hidden border border-white/10">
                      <View className="p-5 bg-slate-900/60 flex-row items-center justify-between">
                        <View className="flex-row items-center gap-4 flex-1">
                          <View className="w-12 h-12 bg-slate-800 rounded-full items-center justify-center border border-primary/40 overflow-hidden">
                             <Image 
                                  source={item.avatar?.uri ? item.avatar : (typeof item.avatar === 'number' ? item.avatar : { uri: item.avatar })} 
                                  className="w-full h-full" 
                                  resizeMode="cover"
                                  style={{ width: "100%", height: "100%" }}
                               />
                          </View>
                          <View className="flex-1">
                            <Text className="text-sm font-bold text-white" numberOfLines={1}>{item.passenger}</Text>
                            <View className="flex-row items-center gap-1.5 mt-0.5">
                              <Text className="text-[10px] font-medium text-on-surface-variant uppercase tracking-tight">{item.type} • {item.time}</Text>
                            </View>
                          </View>
                        </View>
                        <View className="items-end ml-4">
                          <Text className="text-sm font-black text-primary">{item.amount}</Text>
                          <Text className="text-[8px] font-black text-on-surface-variant uppercase mt-1 tracking-widest">{item.weightLabel}</Text>
                        </View>
                      </View>
                    </BlurView>
                  ))}
                </View>
            </>
        ) : (
            <BlurView intensity={95} tint="dark" className="rounded-[2.2rem] overflow-hidden border border-white/10 shadow-2xl mt-4">
              <View className="p-8 bg-slate-900/60 items-center justify-center relative overflow-hidden">
                  <GlowOrb color="#ffffff" size={140} style={{ top: -70, right: -70 }} opacity={0.05} />
                  <View className="w-20 h-20 bg-white/5 rounded-2xl items-center justify-center mb-4 border border-white/10 shadow-xl">
                      <MaterialIcons name="event-busy" size={32} color="#abb9d1" />
                  </View>
                  <Text className="text-lg font-bold text-white mb-2 tracking-tight">No Logs Found</Text>
                  <Text className="text-xs text-on-surface-variant text-center leading-relaxed max-w-[200px]">
                      There is no commute data recorded for {selectedFullDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.
                  </Text>
              </View>
            </BlurView>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
