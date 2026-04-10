import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, Image, TouchableOpacity, Switch, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { getAttendance, getHistory, getUsers, getRoutes } from '../../lib/storage';
import PeeroHeader from "../../components/PeeroHeader";
import EmeraldGlow from "../../components/EmeraldGlow";
import GlowOrb from "../../components/GlowOrb";

export default function MonthlyBillingScreen() {
  const [toggles, setToggles] = useState<Record<string, boolean>>({});
  const [targetDate, setTargetDate] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  
  const [attendanceData, setAttendanceData] = useState<Record<string, any>>({});
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [routesMap, setRoutesMap] = useState<Record<string, any>>({});

  const hydrateData = useCallback(async () => {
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
    
    if (usrs.length > 0) {
        const initialToggles: Record<string, boolean> = {};
        usrs.forEach((u: any) => { initialToggles[u.id] = true; });
        setToggles(prev => ({...initialToggles, ...prev}));
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      hydrateData();
    }, [hydrateData])
  );

  const handleToggle = (id: string) => {
    setToggles(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const shiftMonth = (offset: number) => {
    setTargetDate(prev => {
        const d = new Date(prev);
        d.setMonth(d.getMonth() + offset);
        return d;
    });
  };

  const isCurrentMonth = () => {
    const now = new Date();
    return now.getMonth() === targetDate.getMonth() && now.getFullYear() === targetDate.getFullYear();
  };

  // Calculate Aggregates
  const stats = useMemo(() => {
    let totalFuelSpend = 0;
    let groupDistance = 0;
    let activeLogCount = 0;
    const userShares: Record<string, { share: number, days: number }> = {};
    
    users.forEach(u => {
        userShares[u.id] = { share: 0, days: 0 };
    });

    Object.keys(attendanceData).forEach(dateKey => {
        const logDate = new Date(dateKey);
        // Only sum if it matches the target month/year
        if (logDate.getMonth() !== targetDate.getMonth() || logDate.getFullYear() !== targetDate.getFullYear()) {
            return;
        }

        activeLogCount++;
        const log = attendanceData[dateKey];
        const mRoute = routesMap[log.routes?.m];
        const eRoute = routesMap[log.routes?.e];
        let d = 0;
        if (mRoute) d += parseFloat(mRoute.distance || "0");
        if (eRoute) d += parseFloat(eRoute.distance || "0");
        
        groupDistance += d;

        const fuelCost = (d / (log.avg || 1)) * (log.fuel || 0);
        totalFuelSpend += fuelCost;

        let activeWeight = 0;
        users.forEach(u => {
            if (log.presence[u.id] === 'full') {
                activeWeight += u.fareWeightage === 'Half' ? 0.5 : 1.0;
            }
        });

        if (activeWeight > 0) {
            const baseShare = fuelCost / activeWeight;
             users.forEach(u => {
                if (log.presence[u.id] === 'full') {
                    const weight = u.fareWeightage === 'Half' ? 0.5 : 1.0;
                    userShares[u.id].share += Math.round(baseShare * weight);
                    userShares[u.id].days += 1;
                }
            });
        }
    });

    const passengerBreakdown = users.map(u => ({
        ...u,
        share: userShares[u.id]?.share || 0,
        days: userShares[u.id]?.days || 0
    })).sort((a, b) => b.share - a.share);

    return {
        totalFuelSpend: Math.round(totalFuelSpend),
        groupDistance: Math.round(groupDistance * 10) / 10,
        activeLogCount,
        passengerBreakdown
    };
  }, [attendanceData, users, routesMap, targetDate]);

  return (
    <SafeAreaView className="flex-1 bg-background pb-8">
      <EmeraldGlow />
      {/* TopAppBar */}
      <PeeroHeader
        showBack
        brandingOnRight
        subtitle="Monthly"
        rightIcon="more-vert"
      />

      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
        {/* Monthly Header Navigation */}
        <View className="flex-row justify-between items-end mb-6">
          <View>
            <Text className="text-on-surface-variant text-xs uppercase tracking-widest font-medium mb-1">Billing Period</Text>
            <View className="flex-row items-center">
                <TouchableOpacity onPress={() => shiftMonth(-1)} className="p-1.5 bg-white/5 rounded-full border border-white/5 mr-2">
                    <MaterialIcons name="chevron-left" size={20} color="#4edea3" />
                </TouchableOpacity>
                <Text className="text-2xl md:text-3xl font-extrabold text-white">
                    {targetDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </Text>
                <TouchableOpacity disabled={isCurrentMonth()} onPress={() => shiftMonth(1)} className={`p-1.5 rounded-full border border-white/5 ml-2 ${isCurrentMonth() ? 'opacity-20 bg-transparent' : 'bg-white/5'}`}>
                    <MaterialIcons name="chevron-right" size={20} color="#4edea3" />
                </TouchableOpacity>
            </View>
          </View>
          <View className={`border px-3 py-1 rounded-full ${isCurrentMonth() ? 'bg-primary/10 border-primary/20' : 'bg-on-surface-variant/10 border-on-surface-variant/20'}`}>
            <Text className={`text-[10px] font-bold ${isCurrentMonth() ? 'text-primary' : 'text-on-surface-variant'}`}>
                {isCurrentMonth() ? 'ACTIVE' : 'ARCHIVED'}
            </Text>
          </View>
        </View>

        {/* Summary Card */}
        <BlurView intensity={95} tint="dark" className="rounded-[2.2rem] overflow-hidden border border-white/10 mb-8">
          <View className="p-6 bg-slate-900/60 relative overflow-hidden">
            <GlowOrb color="#4edea3" size={120} style={{ top: -40, right: -40 }} opacity={0.1} />
          
            <View className="flex-row gap-6 relative z-10">
              <View className="flex-1">
                <Text className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-1">Total Fuel Spent</Text>
                <Text className="text-2xl font-black text-white">PKR {stats.totalFuelSpend.toLocaleString()}</Text>
              </View>
              <View className="flex-1 items-end">
                <Text className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-1">Group Distance</Text>
                <Text className="text-xl font-black text-white">{stats.groupDistance} <Text className="text-[10px] text-on-surface-variant font-bold ml-1">KM</Text></Text>
              </View>
            </View>

            {/* Progress Indicator */}
            <View className="mt-8 space-y-2">
              <View className="flex-row justify-between items-center mb-2">
                <Text className="text-[10px] font-bold text-on-surface-variant tracking-widest">SETTLEMENT PROGRESS</Text>
                <Text className="text-[10px] font-black text-primary">{isCurrentMonth() ? '0%' : '100%'}</Text>
              </View>
              <View className="h-1.5 w-full bg-slate-950/50 rounded-full overflow-hidden flex-row">
                <View className={`h-full bg-primary rounded-full ${isCurrentMonth() ? 'w-[0%]' : 'w-[100%]'}`} />
              </View>
            </View>
          </View>
        </BlurView>

        {/* Passenger Breakdown */}
        <View className="mb-8">
          <Text className="text-on-surface-variant text-[10px] font-bold uppercase tracking-[0.2em] px-2 mb-4">Passenger Breakdown</Text>
          
          <View className="gap-y-3">
            {stats.passengerBreakdown.map((p: any) => (
               <BlurView key={p.id} intensity={95} tint="dark" className={`rounded-[1.5rem] overflow-hidden border ${toggles[p.id] ? 'border-primary/30' : 'border-white/10 opacity-70'}`}>
                <View className="p-4 bg-slate-900/60 flex-row items-center justify-between relative overflow-hidden">
                  {toggles[p.id] && <View className="absolute top-0 bottom-0 left-0 w-1 bg-primary border-l border-primary/50" />}
                  <View className="flex-row items-center gap-4 flex-1 pl-1">
                      <View className="w-12 h-12 rounded-xl bg-slate-800 items-center justify-center overflow-hidden border border-white/5">
                          <Image 
                              source={p.avatar?.uri ? p.avatar : (typeof p.avatar === 'number' ? p.avatar : { uri: p.avatar })} 
                              className={`w-full h-full ${!toggles[p.id] ? 'grayscale' : ''}`}
                              resizeMode="cover"
                              style={{ width: "100%", height: "100%" }}
                          />
                      </View>
                    <View>
                      <Text className="font-bold text-white text-sm">{p.fullName}</Text>
                      <View className="flex-row items-center mt-1">
                        <MaterialIcons name="event-note" size={12} color="#bbcabf" />
                        <Text className="text-on-surface-variant text-[10px] font-medium ml-1">{p.days} Days Logged</Text>
                      </View>
                    </View>
                  </View>
                  <View className="flex-row items-center gap-4">
                    <View className="items-end mr-1">
                      <Text className="text-primary font-black text-sm">PKR {p.share.toLocaleString()}</Text>
                      <Text className="text-[8px] text-on-surface-variant font-black uppercase tracking-widest mt-1">Monthly Share</Text>
                    </View>
                    <Switch 
                      value={toggles[p.id]} 
                      onValueChange={() => handleToggle(p.id)} 
                      trackColor={{ false: "#2e3447", true: "#4edea3" }}
                      thumbColor="#ffffff"
                      style={{ transform: [{ scale: 0.8 }] }}
                    />
                  </View>
                </View>
               </BlurView>
            ))}
            {stats.passengerBreakdown.length === 0 && (
                <Text className="text-center text-xs text-on-surface-variant font-medium my-4 italic">No riders found in this group.</Text>
            )}
          </View>
        </View>

        {/* Insights Bento Grid */}
        <View className="flex-row gap-4 mb-8">
          <BlurView intensity={95} tint="dark" className="flex-1 rounded-[1.5rem] overflow-hidden border border-white/10">
            <View className="p-5 bg-slate-900/60 justify-between">
              <MaterialIcons name="assessment" size={24} color="#4edea3" className="mb-4" />
              <View>
                <Text className="text-[10px] text-on-surface-variant font-black uppercase tracking-wider mb-1">Avg Cost/Day</Text>
                <Text className="text-xl font-extrabold text-white">PKR {stats.activeLogCount > 0 ? Math.round(stats.totalFuelSpend / stats.activeLogCount).toLocaleString() : 0}</Text>
              </View>
            </View>
          </BlurView>
          <BlurView intensity={95} tint="dark" className="flex-1 rounded-[1.5rem] overflow-hidden border border-white/10">
            <View className="p-5 bg-slate-900/60 justify-between">
              <MaterialIcons name="group" size={24} color="#b9c7df" className="mb-4" />
              <View>
                <Text className="text-[10px] text-on-surface-variant font-black uppercase tracking-wider mb-1">Total Members</Text>
                <Text className="text-xl font-extrabold text-white">{users.length} Users</Text>
              </View>
            </View>
          </BlurView>
        </View>

        {/* Settlement Action */}
        {isCurrentMonth() && (
            <TouchableOpacity activeOpacity={0.8} className="mb-8">
                <LinearGradient 
                  colors={['#4edea3', '#10b981']} 
                  start={{x:0,y:0}} 
                  end={{x:1,y:0}} 
                  className="w-full py-5 flex-row items-center justify-center border border-primary/20"
                  style={{ borderRadius: 16, overflow: 'hidden' }}
                >
                    <MaterialIcons name="receipt-long" size={20} color="#003824" />
                    <Text className="text-on-primary font-black text-xs uppercase tracking-widest ml-2">Finalize & Close Month</Text>
                </LinearGradient>
            </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
