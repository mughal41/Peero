import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Platform
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import { useFocusEffect } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomAlert from "../../components/CustomAlert";
import EmeraldGlow from "../../components/EmeraldGlow";
import GlowOrb from "../../components/GlowOrb";
import PeeroHeader from "../../components/PeeroHeader";

import { getHistory, getUsers, getAttendance } from "../../lib/storage";

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SETTINGS_KEY = "global_settings";

interface AnalyticsStats {
  totalDistance: number;
  totalFares: number; 
  totalFuelCost: number; 
  fuelCostChange: number; 
  passengerStats: any[];
  chartData: number[]; 
  donutData: { name: string, share: number, amount: number, color: string }[];
}

export default function AnalyticsScreen() {
  const [stats, setStats] = useState<AnalyticsStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [currency, setCurrency] = useState("Rs");
  const [selectedFilter, setSelectedFilter] = useState('Monthly');

  const calculateStats = useCallback(async () => {
    // Only show full-screen loader if it's the first load
    if (!stats) {
      setLoading(true);
    }
    try {
      const allHistory = await getHistory();
      const users = await getUsers();
      const attendance = await getAttendance();
      const settingsStr = await AsyncStorage.getItem(SETTINGS_KEY);
      const settings = settingsStr ? JSON.parse(settingsStr) : {};
      
      const vehicleAvg = parseFloat(settings.vehicleAvg || "14.5");
      const fuelPrice = parseFloat(settings.fuelPrice || "275");
      setCurrency("PKR");

      if (!allHistory || allHistory.length === 0) {
        setStats(null);
        setLoading(false);
        return;
      }

      const today = new Date();
      today.setHours(23, 59, 59, 999);
      
      let filterDays = 30;
      if (selectedFilter === 'Weekly') filterDays = 7;
      if (selectedFilter === 'Custom Range') filterDays = 90;

      const prevCutoffDate = new Date();
      prevCutoffDate.setDate(today.getDate() - filterDays);
      prevCutoffDate.setHours(0, 0, 0, 0);

      const olderCutoffDate = new Date();
      olderCutoffDate.setDate(prevCutoffDate.getDate() - filterDays);
      olderCutoffDate.setHours(0, 0, 0, 0);

      const currentPeriodHistory = allHistory.filter((entry: any) => {
        const entryDate = new Date(entry.date);
        return entryDate >= prevCutoffDate && entryDate <= today;
      });

      const previousPeriodHistory = allHistory.filter((entry: any) => {
        const entryDate = new Date(entry.date);
        return entryDate >= olderCutoffDate && entryDate < prevCutoffDate;
      });

      if (currentPeriodHistory.length === 0) {
        setStats(null);
        setLoading(false);
        return;
      }

      const calculatePeriodMetrics = (history: any[]) => {
          let dist = 0;
          let fuelCost = 0;
          let fares = 0;
          history.forEach(entry => {
              const d = parseFloat(String(entry.totalKm || "0").replace(/,/g, ''));
              dist += d;
              fuelCost += (d / vehicleAvg) * fuelPrice;
              fares += parseFloat(String(entry.totalFare || "0").replace(/,/g, ''));
          });
          return { dist, fuelCost, fares };
      };

      const currentMetrics = calculatePeriodMetrics(currentPeriodHistory);
      const previousMetrics = calculatePeriodMetrics(previousPeriodHistory);
      const fuelCostChange = currentMetrics.fuelCost - previousMetrics.fuelCost;

      const userShares: Record<string, { share: number, count: number }> = {};
      users.forEach((u: any) => userShares[u.id] = { share: 0, count: 0 });

      currentPeriodHistory.forEach((entry: any) => {
          const log = attendance[entry.date];
          if (!log || !log.presence) return;

          const dist = parseFloat(String(entry.totalKm || "0").replace(/,/g, ''));
          const entryFuelCost = (dist / vehicleAvg) * fuelPrice;

          let activeWeight = 0;
          users.forEach((u: any) => {
              if (log.presence[u.id] === 'full') {
                  activeWeight += u.fareWeightage === 'Half' ? 0.5 : 1.0;
              }
          });

          if (activeWeight > 0) {
              const baseShare = entryFuelCost / activeWeight;
              users.forEach((u: any) => {
                  if (log.presence[u.id] === 'full') {
                      const weight = u.fareWeightage === 'Half' ? 0.5 : 1.0;
                      userShares[u.id].share += (baseShare * weight);
                      userShares[u.id].count += 1;
                  }
              });
          }
      });

      const pStats = users.map((u: any) => ({
          id: u.id,
          name: u.fullName,
          avatar: u.avatar,
          attendedCount: userShares[u.id].count,
          totalTripsInPeriod: currentPeriodHistory.length,
          rate: currentPeriodHistory.length > 0 ? (userShares[u.id].count / currentPeriodHistory.length) * 100 : 0,
          contributed: userShares[u.id].share
      })).sort((a: any, b: any) => b.contributed - a.contributed);

      // FARE SHARE DISTRIBUTION DATA (Top 7)
      const colors = ['#4edea3', '#60a5fa', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4', '#10b981', '#6366f1'];
      const totalFuelCost = currentMetrics.fuelCost || 1;
      const shareData = pStats.slice(0, 7).map((p: any, i: number) => ({
         name: p.name,
         share: Math.round((p.contributed / totalFuelCost) * 100),
         amount: Math.round(p.contributed),
         color: colors[i]
      }));
      
      const othersValue = pStats.slice(7).reduce((acc: number, curr: any) => acc + curr.contributed, 0);
      if (othersValue > 0) {
         shareData.push({
            name: 'Others',
            share: Math.round((othersValue / totalFuelCost) * 100),
            amount: Math.round(othersValue),
            color: '#3c4a5e'
         });
      }

      let chartData = [];
      if (selectedFilter === 'Weekly') {
         const dailyBuckets = Array(7).fill(0);
         currentPeriodHistory.forEach((entry: any) => {
            const entryDate = new Date(entry.date);
            const diffDays = Math.floor((today.getTime() - entryDate.getTime()) / (1000 * 3600 * 24));
            if (diffDays >= 0 && diffDays < 7) dailyBuckets[6 - diffDays] += parseFloat(String(entry.totalKm || "0").replace(/,/g, ''));
         });
         chartData = dailyBuckets;
      } else {
         const weeklyBuckets = Array(4).fill(0);
         currentPeriodHistory.forEach((entry: any) => {
            const entryDate = new Date(entry.date);
            const diffDays = Math.floor((today.getTime() - entryDate.getTime()) / (1000 * 3600 * 24));
            const weekIndex = Math.floor(diffDays / 7);
            if (weekIndex >= 0 && weekIndex < 4) weeklyBuckets[3 - weekIndex] += parseFloat(String(entry.totalKm || "0").replace(/,/g, ''));
         });
         chartData = weeklyBuckets;
      }

      setStats({
        totalDistance: currentMetrics.dist,
        totalFares: currentMetrics.fares,
        totalFuelCost: currentMetrics.fuelCost,
        fuelCostChange: fuelCostChange,
        passengerStats: pStats,
        chartData: chartData,
        donutData: shareData
      });
    } catch (error) {
      console.error("Failed to calculate stats", error);
    } finally {
      setLoading(false);
    }
  }, [selectedFilter]);

  useFocusEffect(
    useCallback(() => {
      calculateStats();
    }, [calculateStats])
  );



  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <EmeraldGlow />
        <Text style={styles.primaryText}>Processing Accuracy...</Text>
      </View>
    );
  }

  const maxVal = stats ? Math.max(...stats.chartData, 0.1) : 1;
  const barHeights = stats ? stats.chartData.map(d => Math.max((d / maxVal) * 80, 5)) : [];
  const topShare = stats?.donutData[0]?.share || 0;
  const donutRotation = (topShare / 100) * 360 - 45;

  return (
    <SafeAreaView style={styles.container}>
      <EmeraldGlow />
      <PeeroHeader />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.maxWidthContainer}>
            <View className="pt-2 pb-6">
                <Text className="text-3xl font-extrabold text-white tracking-tight">Insights</Text>
                <Text className="text-slate-400 text-sm font-medium mt-1">Fare and Monthly Trip Analytics</Text>
            </View>
            
            {/* Filter Tabs */}
            <View style={styles.segmentedContainer}>
                <BlurView intensity={95} tint="dark" style={styles.blurTabs}>
                    <View style={styles.segmentedControl}>
                        {['Weekly', 'Monthly', 'Custom Range'].map(filter => (
                            <TouchableOpacity 
                                key={filter}
                                activeOpacity={0.8}
                                onPress={() => setSelectedFilter(filter)}
                                style={[
                                    styles.segmentedItem,
                                    selectedFilter === filter && styles.segmentedItemActive
                                ]}
                            >
                                <Text style={[
                                    styles.segmentedText,
                                    selectedFilter === filter && styles.segmentedTextActive
                                ]}>
                                    {filter}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </BlurView>
            </View>

            {!stats || stats.totalDistance === 0 ? (
               <View style={styles.emptyCard}>
                 <BlurView intensity={90} tint="dark" style={styles.blurCard}>
                    <View style={styles.emptyContent}>
                        <MaterialIcons name="assessment" size={48} color="#4edea3" style={{ opacity: 0.2 }} />
                        <Text style={styles.emptyTitle}>Incomplete data.</Text>
                        <Text style={styles.emptySubtitle}>History entries for this period will appear as you log trips.</Text>
                    </View>
                 </BlurView>
               </View>
            ) : (
            <>
            {/* Distance Card */}
            <View style={styles.cardContainer}>
                <BlurView intensity={95} tint="dark" style={styles.blurCard}>
                    <View style={styles.cardContent}>
                        <GlowOrb color="#4edea3" size={140} style={{ top: -30, right: -30 }} opacity={0.12} />
                        
                        <View style={styles.cardHeader}>
                            <View>
                                <Text style={styles.label}>Distance Traveled</Text>
                                <View style={styles.valRow}>
                                    <Text style={styles.valText}>{stats.totalDistance.toFixed(1)}</Text>
                                    <Text style={styles.valUnit}>km</Text>
                                </View>
                            </View>
                            <View style={styles.tag}>
                                <MaterialIcons name="trending-up" size={12} color="#4edea3" />
                                <Text style={styles.tagText}>{selectedFilter === 'Weekly' ? '7 Days' : '30 Days'}</Text>
                            </View>
                        </View>
                        
                        <View style={styles.graphContainer}>
                            {barHeights.map((h, i) => (
                            <View 
                                key={`bar-${i}`} 
                                style={[
                                styles.bar, 
                                i < (barHeights.length - 1) ? { opacity: 0.1 } : styles.barPrimary, 
                                i === (barHeights.length - 1) && styles.barHighlight,
                                { height: `${h}%` }
                                ]} 
                            />
                            ))}
                        </View>
                        <View style={styles.graphLabels}>
                            {selectedFilter === 'Weekly' ? (
                            ['S', 'M', 'T', 'W', 'T', 'F', 'T'].map((l, index) => <Text key={index} style={styles.graphLabel}>{l}</Text>)
                            ) : (
                            ['W1', 'W2', 'W3', 'Curr'].map(l => <Text key={l} style={styles.graphLabel}>{l}</Text>)
                            )}
                        </View>
                    </View>
                </BlurView>
            </View>

            {/* Bento Grid */}
            <View style={styles.bentoGrid}>
                
                {/* Fare Distribution Stacked Bar */}
                <View style={[styles.cardContainer, styles.bentoItem]}>
                    <BlurView intensity={95} tint="dark" style={styles.blurCard}>
                        <View style={styles.cardContent}>
                            <GlowOrb color="#f59e0b" size={140} style={{ bottom: -30, left: -30 }} opacity={0.1} />
                            
                            <View>
                                <View style={[styles.iconBox, { backgroundColor: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.2)' }]}>
                                    <MaterialIcons name="insights" size={24} color="#f59e0b" />
                                </View>
                                <Text style={styles.bentoTitle}>Fare Distribution</Text>
                                <Text style={styles.bentoDesc}>Passenger cost share</Text>
                            </View>

                            <View style={styles.bentoFooter}>
                                {/* Space reclaimed by removing PKR total */}
                                
                                <View style={[styles.stackedBar, { marginTop: 0 }]}>
                                    {stats.donutData.map((d, i) => (
                                        <View 
                                            key={i} 
                                            style={[
                                                styles.barSegment, 
                                                { width: `${d.share}%`, backgroundColor: d.color },
                                                i === 0 && { borderTopLeftRadius: 8, borderBottomLeftRadius: 8 },
                                                i === stats.donutData.length - 1 && { borderTopRightRadius: 8, borderBottomRightRadius: 8 }
                                            ]} 
                                        />
                                    ))}
                                </View>
                                
                                <View style={styles.legend}>
                                    {stats.donutData.map((d, i) => (
                                    <View key={i} style={styles.legendItem}>
                                        <View style={styles.legendRow}>
                                            <View style={[styles.dot, { backgroundColor: d.color }]} />
                                            <Text style={styles.legendText} numberOfLines={1}>
                                                {d.name} <Text style={styles.legendPercentage}>{d.share}%</Text>
                                            </Text>
                                        </View>
                                    </View>
                                    ))}
                                </View>
                            </View>
                        </View>
                    </BlurView>
                </View>

                {/* Fuel Spending Trend */}
                <View style={[styles.cardContainer, styles.bentoItem]}>
                    <BlurView intensity={95} tint="dark" style={styles.blurCard}>
                        <View style={[styles.cardContent, { backgroundColor: 'rgba(96, 165, 250, 0.05)' }]}>
                            <GlowOrb color="#60a5fa" size={140} style={{ top: -20, right: -20 }} opacity={0.15} />
                            <View>
                                <View style={styles.iconBox}>
                                    <MaterialIcons name="local-gas-station" size={24} color="#60a5fa" />
                                </View>
                                <Text style={styles.bentoTitle}>Fuel Spending</Text>
                                <Text style={styles.bentoDesc}>Actual expense trend</Text>
                            </View>
                            <View style={styles.bentoFooter}>
                                <Text style={styles.savingsText}>PKR {Math.round(stats.totalFuelCost).toLocaleString()}</Text>
                                <View style={styles.trendContainer}>
                                <MaterialIcons 
                                    name={stats.fuelCostChange <= 0 ? "arrow-downward" : "arrow-upward"} 
                                    size={14} 
                                    color={stats.fuelCostChange <= 0 ? "#4edea3" : "#ffb4ab"} 
                                />
                                <Text style={[styles.trendText, { color: stats.fuelCostChange <= 0 ? "#4edea3" : "#ffb4ab" }]}>
                                    PKR {Math.abs(Math.round(stats.fuelCostChange)).toLocaleString()} 
                                    <Text style={styles.trendLabel}> {stats.fuelCostChange <= 0 ? 'LESS' : 'MORE'}</Text>
                                </Text>
                                </View>
                                <View style={styles.progressBase}>
                                    <View style={[styles.progressVal, { width: stats.fuelCostChange <= 0 ? '35%' : '75%', backgroundColor: stats.fuelCostChange <= 0 ? '#4edea3' : '#ffb4ab' }]} />
                                </View>
                            </View>
                        </View>
                    </BlurView>
                </View>

            </View>

            {/* Passenger List */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <View style={styles.sectionTitleRow}>
                        <MaterialIcons name="groups" size={20} color="#4edea3" />
                        <Text style={styles.sectionTitle}>Passenger Activity</Text>
                    </View>
                    <Text style={styles.sectionMeta}>{stats.passengerStats.length} Active</Text>
                </View>
                <View style={styles.list}>
                    {stats.passengerStats.map((p, index) => {
                        const imageSource = p.avatar?.uri ? p.avatar : (typeof p.avatar === 'number' ? p.avatar : { uri: p.avatar });
                        return (
                            <View key={index} style={styles.pCardContainer}>
                                <BlurView intensity={90} tint="dark" style={styles.blurPCard}>
                                    <TouchableOpacity activeOpacity={0.7} style={styles.pCardContent}>
                                        <View style={styles.pAvatarWrap}>
                                            <Image source={imageSource} style={styles.pAvatar} resizeMode="cover" />
                                        </View>
                                        <View style={styles.pContent}>
                                            <View style={styles.pHeader}>
                                                <Text style={styles.pName}>{p.name}</Text>
                                                <View style={styles.pBadge}>
                                                    <Text style={styles.pBadgeText}>{p.attendedCount} d</Text>
                                                </View>
                                            </View>
                                            <View style={styles.pMeta}>
                                                <Text style={styles.pMetaText}>
                                                    PKR <Text style={styles.whiteText}>{Math.round(p.contributed).toLocaleString()}</Text>
                                                </Text>
                                                <View style={styles.metaDivider} />
                                                <Text style={styles.pMetaText}>
                                                    RATE <Text style={styles.primaryHighlight}>{p.rate.toFixed(0)}%</Text>
                                                </Text>
                                            </View>
                                        </View>
                                        <MaterialIcons name="chevron-right" size={20} color="rgba(255,255,255,0.2)" />
                                    </TouchableOpacity>
                                </BlurView>
                            </View>
                        );
                    })}
                </View>
            </View>
            </>
            )}

        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0c1324' },
  scrollContent: { paddingBottom: 140, paddingTop: 16 },
  maxWidthContainer: { maxWidth: 600, alignSelf: 'center', width: '100%', paddingHorizontal: 24 },
  segmentedContainer: { marginBottom: 24 },
  blurTabs: { borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)' },
  segmentedControl: { flexDirection: 'row', backgroundColor: 'rgba(15, 23, 42, 0.4)', padding: 4 },
  segmentedItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 12 },
  segmentedItemActive: { backgroundColor: 'rgba(78, 222, 163, 0.12)', borderWidth: 1, borderColor: 'rgba(78, 222, 163, 0.2)' },
  segmentedText: { fontSize: 13, fontWeight: '600', color: 'rgba(187, 202, 191, 0.6)' },
  segmentedTextActive: { fontWeight: '800', color: '#4edea3' },
  cardContainer: { marginBottom: 16 },
  blurCard: { flex: 1, borderRadius: 32, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)' },
  cardContent: { flex: 1, padding: 24, backgroundColor: 'rgba(15, 23, 42, 0.5)', position: 'relative', overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  label: { fontSize: 10, fontWeight: '900', color: '#bbcabf', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 8 },
  valRow: { flexDirection: 'row', alignItems: 'baseline' },
  valText: { fontSize: 36, fontWeight: '900', color: '#ffffff', letterSpacing: -1 },
  valUnit: { fontSize: 13, color: '#bbcabf', marginLeft: 6, fontWeight: '700', textTransform: 'uppercase' },
  tag: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(78, 222, 163, 0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(78, 222, 163, 0.2)' },
  tagText: { color: '#4edea3', fontSize: 10, fontWeight: '900', marginLeft: 4, textTransform: 'uppercase' },
  graphContainer: { height: 100, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-around', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: 'rgba(255, 255, 255, 0.05)' },
  bar: { width: 14, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 8 },
  barPrimary: { backgroundColor: 'rgba(78, 222, 163, 0.2)' },
  barHighlight: { backgroundColor: '#4edea3' },
  graphLabels: { flexDirection: 'row', justifyContent: 'space-around', marginTop: 12 },
  graphLabel: { fontSize: 9, fontWeight: '900', color: 'rgba(187, 202, 191, 0.5)', textTransform: 'uppercase', width: 14, textAlign: 'center' },
  bentoGrid: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  bentoItem: { flex: 1, minHeight: 280 },
  totalCollection: { marginTop: 4, marginBottom: 12 },
  collectionUnit: { fontSize: 8, fontWeight: '900', color: 'rgba(187, 202, 191, 0.5)', letterSpacing: 1 },
  collectionVal: { fontSize: 24, fontWeight: '900', color: '#ffffff', letterSpacing: -0.5 },
  stackedBar: { height: 8, flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 8, overflow: 'hidden', marginTop: 14, marginBottom: 8 },
  barSegment: { height: '100%' },
  legend: { marginTop: 4 },
  legendItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  legendRow: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
  legendText: { fontSize: 11, color: 'rgba(255, 255, 255, 0.7)', fontWeight: '600', flex: 1 },
  legendRight: { alignItems: 'flex-end' },
  legendPercentage: { fontSize: 11, fontWeight: '900', color: '#4edea3', marginLeft: 4 },
  legendAmount: { fontSize: 10, color: 'rgba(187, 202, 191, 0.6)', fontWeight: '600', marginTop: 1 },
  iconBox: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(96, 165, 250, 0.1)', alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderWidth: 1, borderColor: 'rgba(96, 165, 250, 0.2)' },
  bentoTitle: { fontSize: 18, fontWeight: '800', color: '#ffffff' },
  bentoDesc: { fontSize: 11, fontWeight: '600', color: 'rgba(187, 202, 191, 0.6)', marginTop: 2 },
  bentoFooter: { marginTop: 24 },
  savingsText: { fontSize: 24, fontWeight: '900', color: '#60a5fa', letterSpacing: -0.5 },
  trendContainer: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  trendText: { fontSize: 12, fontWeight: '800', marginLeft: 4 },
  trendLabel: { fontSize: 9, fontWeight: '900', opacity: 0.5 },
  progressBase: { height: 6, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderRadius: 3, marginTop: 14, overflow: 'hidden' },
  progressVal: { height: '100%', borderRadius: 3 },
  section: { marginTop: 8, marginBottom: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, paddingHorizontal: 4 },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
  sectionMeta: { fontSize: 10, fontWeight: '900', color: '#4edea3', textTransform: 'uppercase', letterSpacing: 1 },
  list: { gap: 12 },
  pCardContainer: { borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' },
  blurPCard: { },
  pCardContent: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(15, 23, 42, 0.4)', padding: 16 },
  pAvatarWrap: { width: 52, height: 52, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', padding: 3, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  pAvatar: { width: '100%', height: '100%', borderRadius: 13 },
  pContent: { flex: 1, marginLeft: 16 },
  pHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  pName: { fontSize: 15, fontWeight: '700', color: '#ffffff' },
  pBadge: { backgroundColor: 'rgba(78, 222, 163, 0.12)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(78, 222, 163, 0.2)' },
  pBadgeText: { fontSize: 10, fontWeight: '900', color: '#4edea3', textTransform: 'lowercase' },
  pMeta: { flexDirection: 'row', alignItems: 'center' },
  pMetaText: { fontSize: 10, fontWeight: '800', color: 'rgba(187, 202, 191, 0.6)', textTransform: 'uppercase', letterSpacing: 1 },
  metaDivider: { width: 1, height: 10, backgroundColor: 'rgba(255, 255, 255, 0.1)', marginHorizontal: 12 },
  whiteText: { color: '#ffffff', fontWeight: '900' },
  primaryHighlight: { color: '#4edea3', fontWeight: '900' },
  primaryText: { color: '#4edea3', fontWeight: '800', fontSize: 18 },

  emptyCard: { borderRadius: 32, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)', borderStyle: 'dashed' },
  emptyContent: { padding: 48, alignItems: 'center', backgroundColor: 'rgba(15, 23, 42, 0.5)' },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: 'rgba(255, 255, 255, 0.7)', marginTop: 20 },
  emptySubtitle: { fontSize: 13, color: 'rgba(187, 202, 191, 0.5)', textAlign: 'center', marginTop: 10, lineHeight: 20 }
});
