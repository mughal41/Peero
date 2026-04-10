import { MaterialIcons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { router, useFocusEffect } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  Dimensions,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import CustomAlert from "../../components/CustomAlert";
import EmeraldGlow from "../../components/EmeraldGlow";
import GlowOrb from "../../components/GlowOrb";
import PeeroHeader from "../../components/PeeroHeader";
import { getAttendance, getHistory, getRoutes, getUsers, saveAttendance, saveHistory } from "../../lib/storage";

interface RouteCardProps {
  title: string;
  stops: string[];
  distance: string;
  isActive?: boolean;
  onPress?: () => void;
}

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const RouteCard = ({ title, stops, distance, isActive, onPress, isSingle }: RouteCardProps & { isSingle?: boolean }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onPress}
    style={{ width: isSingle ? SCREEN_WIDTH - 48 : 240 }}
    className={`rounded-[2.2rem] p-4 border transition-all ${isActive
        ? "bg-primary/10 border-primary/40"
        : "bg-slate-900/60 border-white/5"
      }`}
  >
    <View className="flex-row justify-between items-center mb-6">
      <Text className="text-[10px] font-black uppercase tracking-widest text-primary">
        {title}
      </Text>
      <Text className="text-xs font-black text-primary/80">
        {distance} KM
      </Text>
    </View>

    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ alignItems: 'flex-start', flexGrow: 1, paddingHorizontal: 4 }}
    >
      {stops.map((stop, index) => (
        <React.Fragment key={index}>
          <View className="items-center" style={{ width: 50 }}>
            <View
              className={`w-2.5 h-2.5 rounded-full border-2 ${isActive ? 'bg-primary border-primary/50 flex-shrink-0' : 'bg-on-surface-variant/20 border-on-surface-variant/10 flex-shrink-0'}`}
              style={isActive ? { shadowColor: "#4edea3", shadowOpacity: 0.3, shadowRadius: 4 } : {}}
            />
            <Text
              numberOfLines={1}
              className="text-[8px] font-black text-on-surface-variant/60 uppercase tracking-tighter mt-2 w-full text-center"
            >
              {stop}
            </Text>
          </View>
          {index < stops.length - 1 && (
            <View className={`h-[1px] w-6 mx-0.5 mt-[4px] ${isActive ? 'bg-primary/40' : 'bg-white/10'}`} />
          )}
        </React.Fragment>
      ))}
    </ScrollView>
  </TouchableOpacity>
);

interface MemberProps {
  name: string;
  avatar: any;
  status: "full" | "morning" | "evening" | "absent";
  onToggle?: () => void;
}

const MemberItem = ({ name, avatar, status, onToggle }: MemberProps) => {
  const getStatusIcon = () => {
    switch (status) {
      case "full": return "check";
      case "absent": return "close";
      default: return "close";
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case "full": return "#4edea3";
      case "absent": return "#555";
      default: return "#555";
    }
  };

  const imageSource = avatar?.uri ? avatar : (typeof avatar === 'number' ? avatar : { uri: avatar });

  return (
    <View className="items-center mr-3 mb-2">
      <Pressable
        onPress={onToggle}
        className={`relative ${status === "absent" ? "opacity-40 grayscale" : ""}`}
      >
        <View
          style={{ borderColor: getStatusColor() }}
          className="w-14 h-14 rounded-2xl border-2 overflow-hidden bg-slate-800"
        >
          <Image source={imageSource} className="w-full h-full" resizeMode="cover"
            style={{ width: "100%", height: "100%" }} />
        </View>
        <View
          style={{ backgroundColor: getStatusColor() }}
          className="absolute -top-1 -right-1 w-5 h-5 rounded-full border-2 border-background items-center justify-center"
        >
          <MaterialIcons name={getStatusIcon()} size={10} color="#fff" />
        </View>
      </Pressable>
      <Text className="text-[11px] font-medium mt-2 text-on-surface-variant">{name}</Text>
    </View>
  );
};

const MemberGridItem = React.memo(({ name, avatar, status, onToggle, weightage }: { name: string, avatar: any, status: string, onToggle: () => void, weightage: string }) => {
  const isActive = status === 'full';
  const getStatusColor = () => isActive ? "#4edea3" : "#475569";
  const getStatusIcon = () => isActive ? "check" : "close";
  const imageSource = avatar?.uri ? avatar : (typeof avatar === 'number' ? avatar : { uri: avatar });

  return (
    <TouchableOpacity
      onPress={onToggle}
      activeOpacity={0.7}
      className={`p-3 rounded-2xl flex-col items-center gap-1 border ${isActive
          ? "bg-primary/10 border-primary/40"
          : "bg-white/5 border-white/5 opacity-40"
        }`}
      style={{ width: '31%', marginBottom: '3.5%' }}
    >
      <View className="relative mb-1">
        <View
          style={{ borderColor: getStatusColor() }}
          className="w-12 h-12 rounded-xl border-2 overflow-hidden bg-slate-800"
        >
          <Image
            source={imageSource}
            className="w-full h-full"
            style={{ 
              width: "100%", 
              height: "100%",
              opacity: isActive ? 1 : 0.6
            }}
            resizeMode="cover"
          />
        </View>
        <View
          style={{ backgroundColor: getStatusColor() }}
          className="absolute -top-1 -right-1 w-4 h-4 rounded-full border border-background items-center justify-center"
        >
          <MaterialIcons name={getStatusIcon()} size={8} color="#fff" />
        </View>
      </View>
      <Text className={`text-[7px] font-black uppercase tracking-widest text-center ${isActive ? 'text-primary' : 'text-on-surface-variant'}`}>
        {name} {weightage === 'Half' ? '½' : ''}
      </Text>
    </TouchableOpacity>
  );
});

export default function DashboardScreen() {
  const [fuelPrice, setFuelPrice] = useState("284.5");
  const [vehicleAvg, setVehicleAvg] = useState("14.2");
  const [morningRoutes, setMorningRoutes] = useState<any[]>([]);
  const [eveningRoutes, setEveningRoutes] = useState<any[]>([]);
  const [passengers, setPassengers] = useState<any[]>([]);
  const [selectedMorningId, setSelectedMorningId] = useState<string | null>(null);
  const [selectedEveningId, setSelectedEveningId] = useState<string | null>(null);
  const [attendance, setAttendance] = useState<Record<string, string>>({});
  const [estimatedFare, setEstimatedFare] = useState("0");
  const [totalKm, setTotalKm] = useState("0");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alreadyLogged, setAlreadyLogged] = useState(false);
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: "",
    description: "",
    type: "info" as "success" | "error" | "warning" | "info",
    onConfirm: () => { },
  });

  const showAlert = (title: string, description: string, type: "success" | "error" | "warning" | "info" = "info", onConfirm?: () => void) => {
    setAlertConfig({
      visible: true,
      title,
      description,
      type,
      onConfirm: () => {
        setAlertConfig((prev) => ({ ...prev, visible: false }));
        if (onConfirm) onConfirm();
      },
    });
  };

  const getTodayKey = () => new Date().toISOString().split('T')[0];

  const hydrateData = useCallback(async () => {
    const users = await getUsers();
    const routes = await getRoutes();
    const history = await getHistory();
    const currentAttendance = await getAttendance();

    const mRoutes = routes.filter((r: any) => r.mode === "morning");
    const eRoutes = routes.filter((r: any) => r.mode === "evening");

    setPassengers(users);
    setMorningRoutes(mRoutes);
    setEveningRoutes(eRoutes);

    // Default selections
    if (mRoutes.length > 0 && !selectedMorningId) setSelectedMorningId(mRoutes[0].id);
    if (eRoutes.length > 0 && !selectedEveningId) setSelectedEveningId(eRoutes[0].id);

    // Initial attendance
    const initialAttendance: Record<string, string> = {};
    users.forEach((p: any) => {
      initialAttendance[p.id] = "full";
    });
    setAttendance(initialAttendance);

    // Check if already logged today
    const today = getTodayKey();
    if (currentAttendance[today]) {
      setAlreadyLogged(true);
    }
  }, [selectedMorningId, selectedEveningId]);

  useFocusEffect(
    useCallback(() => {
      hydrateData();
    }, [hydrateData])
  );

  const [farePerPerson, setFarePerPerson] = useState("0");

  useEffect(() => {
    const mRoute = morningRoutes.find(r => r.id === selectedMorningId);
    const eRoute = eveningRoutes.find(r => r.id === selectedEveningId);

    // Total KM matches exactly what's selected
    const mDist = parseFloat(mRoute?.distance || "0");
    const eDist = parseFloat(eRoute?.distance || "0");
    const total = mDist + eDist;
    setTotalKm(total.toFixed(1));

    const price = parseFloat(fuelPrice || "0");
    const avg = parseFloat(vehicleAvg || "1");

    // Recovery Goal: The total fuel cost for the trip
    const hasBothRoutes = selectedMorningId && selectedEveningId;

    if (avg > 0 && hasBothRoutes && passengers.length > 0) {
      const totalTripFuelCost = (total / avg) * price;

      // Calculate active weight (Present members)
      const activeWeight = passengers.reduce((sum, p) => {
        if (attendance[p.id] === 'full') {
          const weight = p.fareWeightage === 'Half' ? 0.5 : 1.0;
          return sum + weight;
        }
        return sum;
      }, 0);

      // We recover the FULL fuel cost as long as there is at least ONE person in the circle
      // But the "Fare Per Person" is calculated based on how many people are SHARING the cost today.
      if (activeWeight > 0) {
        setEstimatedFare(Math.round(totalTripFuelCost).toLocaleString());

        // Individual fare (Unit = 1.0 weight)
        const currentBaseShare = totalTripFuelCost / activeWeight;
        setFarePerPerson(Math.round(currentBaseShare).toLocaleString());
      } else {
        setEstimatedFare("0");
        setFarePerPerson("0");
      }
    } else {
      setEstimatedFare("0");
      setFarePerPerson("0");
    }
  }, [selectedMorningId, selectedEveningId, fuelPrice, vehicleAvg, morningRoutes, eveningRoutes, attendance, passengers]);

  const toggleAttendance = (passengerId: string) => {
    setAttendance(prev => {
      const current = prev[passengerId];
      const next = current === "full" ? "absent" : "full";
      return { ...prev, [passengerId]: next };
    });
  };

  const handleShareTicket = async () => {
    // Validation
    const missingItems: string[] = [];
    if (!selectedMorningId) missingItems.push('Morning Route');
    if (!selectedEveningId) missingItems.push('Evening Route');
    if (!fuelPrice || parseFloat(fuelPrice) === 0) missingItems.push('Fuel Price');
    if (!vehicleAvg || parseFloat(vehicleAvg) === 0) missingItems.push('Vehicle Average');
    if (activeCount === 0) missingItems.push('At least 1 active passenger');

    if (missingItems.length > 0) {
      showAlert(
        'Incomplete Data',
        `Please provide the following before sharing a ticket:\n\n• ${missingItems.join('\n• ')}`,
        'warning'
      );
      return;
    }

    // Collect active passenger data
    const activePassengers = passengers
      .filter(p => attendance[p.id] === 'full')
      .map(p => ({
        id: p.id,
        name: p.fullName.split(' ')[0],
        avatar: p.avatar,
        weightage: p.fareWeightage
      }));

    router.push({
      pathname: "/receipt",
      params: {
        preview: "true",
        fare: farePerPerson,
        totalKm: totalKm,
        mRoute: selMRoute?.name || "NONE",
        mDist: selMRoute?.distance || "0",
        eRoute: selERoute?.name || "NONE",
        eDist: selERoute?.distance || "0",
        activeCount: activeCount,
        passengers: JSON.stringify(activePassengers)
      }
    });
  };

  const activeCount = passengers.filter(p => attendance[p.id] === 'full').length;
  const hasWeightedShare = passengers.some(p => p.fareWeightage === 'Half' && attendance[p.id] === 'full');
  const selMRoute = morningRoutes.find(r => r.id === selectedMorningId);
  const selERoute = eveningRoutes.find(r => r.id === selectedEveningId);

  const handleSubmission = async () => {
    if (alreadyLogged) return;

    // Validation
    const missingItems: string[] = [];
    if (!selectedMorningId) missingItems.push('Morning Route');
    if (!selectedEveningId) missingItems.push('Evening Route');
    if (!fuelPrice || parseFloat(fuelPrice) === 0) missingItems.push('Fuel Price');
    if (!vehicleAvg || parseFloat(vehicleAvg) === 0) missingItems.push('Vehicle Average');
    if (activeCount === 0) missingItems.push('At least 1 active passenger');

    if (missingItems.length > 0) {
      showAlert(
        'Incomplete Data',
        `Please complete the following before logging a trip:\n\n• ${missingItems.join('\n• ')}`,
        'warning'
      );
      return;
    }

    showAlert(
      "Log Daily Trip",
      `Are you sure you want to finalize today's commute? Estimated earnings: ${estimatedFare} PKR.`,
      "info",
      async () => {
        setIsSubmitting(true);

        const today = getTodayKey();
        const mRoute = morningRoutes.find(r => r.id === selectedMorningId);
        const eRoute = eveningRoutes.find(r => r.id === selectedEveningId);

        const logEntry = {
          routes: { m: selectedMorningId, e: selectedEveningId },
          fuel: parseFloat(fuelPrice),
          avg: parseFloat(vehicleAvg),
          presence: attendance,
          timestamp: new Date().toISOString()
        };

        const currentAttendance = await getAttendance();
        currentAttendance[today] = logEntry;
        await saveAttendance(currentAttendance);

        const historyEntry = {
          date: today,
          morningRoute: mRoute?.name,
          eveningRoute: eRoute?.name,
          totalFare: estimatedFare,
          totalKm: totalKm,
          passengerCount: Object.values(attendance).filter(s => s !== 'absent').length
        };

        const history = await getHistory();
        await saveHistory([historyEntry, ...history]);

        setIsSubmitting(false);
        setAlreadyLogged(true);
      }
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <StatusBar barStyle="light-content" />
      <EmeraldGlow />

      {/* Header */}
      <PeeroHeader />

      {/* Section Title */}
      <View className="px-6 pt-4 pb-2">
        <Text className="text-3xl font-extrabold text-on-surface tracking-tight">Fare Calculator</Text>
        <Text className="text-on-surface-variant text-sm font-medium mt-1">Configure routes, riders, and log your daily commute.</Text>
      </View>

      {/* Fixed Top: Fare Preview Section */}
      <View className="px-6 mb-4">
        <BlurView
          intensity={95}
          tint="dark"
          className="rounded-[2.2rem] overflow-hidden border border-white/10"
        >
          <View className="p-5 bg-slate-900/60 relative overflow-hidden">
            {/* The exact bloom effect div requested by user */}
            <View className="absolute -top-12 -right-12 w-40 h-40 bg-primary/10 rounded-full" style={{ filter: 'blur(35px)' } as any} />

            <View className="flex-row justify-between items-start">
              <View className="flex-1">
                <Text className="text-[9px] font-black uppercase tracking-[0.3em] text-primary/50 mb-1">
                  Fare Preview
                </Text>
                <View className="flex-row items-baseline mb-3">
                  <Text className="text-[11px] font-bold text-primary mr-1 opacity-80">Rs.</Text>
                  <Text className="text-5xl font-black text-on-surface tracking-tighter">
                    {farePerPerson}
                  </Text>
                </View>
                <View className="flex-row gap-2">
                  <View className="bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                    <Text className="text-[7px] font-bold text-on-surface-variant uppercase">{activeCount} PASSENGERS</Text>
                  </View>
                  <View className="bg-white/5 px-2 py-0.5 rounded-full border border-white/5">
                    <Text className="text-[7px] font-bold text-on-surface-variant uppercase tracking-widest">{totalKm} KM TOTAL</Text>
                  </View>
                </View>
              </View>

              {/* Minimized Legs Breakdown */}
              <View className="items-end gap-y-2 pt-1">
                <View className="items-end">
                  <Text className="text-[7px] font-black text-on-surface-variant uppercase mb-0.5">Morning</Text>
                  <Text className="text-[9px] font-bold text-on-surface/70" numberOfLines={1}>{selMRoute?.name || "NONE"}</Text>
                </View>
                <View className="items-end">
                  <Text className="text-[7px] font-black text-on-surface-variant uppercase mb-0.5">Evening</Text>
                  <Text className="text-[9px] font-bold text-on-surface/70" numberOfLines={1}>{selERoute?.name || "NONE"}</Text>
                </View>
              </View>
            </View>
            {hasWeightedShare && (
              <Text className="text-[7px] font-bold text-primary/30 uppercase mt-3 text-center tracking-[2px]">Weighted Share Applied</Text>
            )}
          </View>
        </BlurView>
      </View>

      <ScrollView
        className="flex-1 px-6"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 }}
      >
        {/* Morning Route */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <View className="flex-row items-center">
              <Text className="text-[9px] font-bold text-on-surface-variant uppercase tracking-widest opacity-60">
                Morning Leg
              </Text>
            </View>
            <Text className="text-[8px] text-primary font-black uppercase tracking-widest">Select One</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {morningRoutes.length === 0 ? (
              <TouchableOpacity
                onPress={() => router.push('/create-route?mode=morning')}
                activeOpacity={0.8}
                style={{ width: SCREEN_WIDTH - 48 }}
                className="rounded-[2.2rem] p-5 border border-dashed border-white/10 bg-white/[0.03] items-center justify-center min-h-[80px]"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center">
                    <MaterialIcons name="add" size={18} color="#4edea3" />
                  </View>
                  <View>
                    <Text className="text-sm font-bold text-white/60">No Morning Route</Text>
                    <Text className="text-[9px] font-black text-primary/50 uppercase tracking-widest mt-0.5">Tap to Create</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ) : (
              morningRoutes.map((route, idx) => (
                <React.Fragment key={route.id}>
                  <RouteCard
                    title={route.name}
                    stops={route.stops}
                    distance={route.distance}
                    isActive={selectedMorningId === route.id}
                    isSingle={morningRoutes.length === 1}
                    onPress={() => setSelectedMorningId(route.id)}
                  />
                  {idx < morningRoutes.length - 1 && <View className="w-3" />}
                </React.Fragment>
              ))
            )}
          </ScrollView>
        </View>

        {/* Evening Route */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-3">
            <View className="flex-row items-center">
              <Text className="text-[9px] font-bold text-on-surface-variant uppercase tracking-widest opacity-60">
                Evening Leg
              </Text>
            </View>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row">
            {eveningRoutes.length === 0 ? (
              <TouchableOpacity
                onPress={() => router.push('/create-route?mode=evening')}
                activeOpacity={0.8}
                style={{ width: SCREEN_WIDTH - 48 }}
                className="rounded-[2.2rem] p-5 border border-dashed border-white/10 bg-white/[0.03] items-center justify-center min-h-[80px]"
              >
                <View className="flex-row items-center gap-3">
                  <View className="w-8 h-8 rounded-full bg-primary/10 items-center justify-center">
                    <MaterialIcons name="add" size={18} color="#4edea3" />
                  </View>
                  <View>
                    <Text className="text-sm font-bold text-white/60">No Evening Route</Text>
                    <Text className="text-[9px] font-black text-primary/50 uppercase tracking-widest mt-0.5">Tap to Create</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ) : (
              eveningRoutes.map((route, idx) => (
                <React.Fragment key={route.id}>
                  <RouteCard
                    title={route.name}
                    stops={route.stops}
                    distance={route.distance}
                    isActive={selectedEveningId === route.id}
                    isSingle={eveningRoutes.length === 1}
                    onPress={() => setSelectedEveningId(route.id)}
                  />
                  {idx < eveningRoutes.length - 1 && <View className="w-3" />}
                </React.Fragment>
              ))
            )}
          </ScrollView>
        </View>

        {/* Composite Glass Container: Riders + Fuel + Vehicle */}
        <BlurView intensity={95} tint="dark" className="rounded-[2.2rem] overflow-hidden border border-white/10 mb-8">
          <View className="p-6 bg-slate-900/60 relative overflow-hidden">
            <GlowOrb 
              size={140}
              color="#4edea3"
              style={{ top: -70, right: -70 }}
            />

            <View className="flex-row items-center mb-5 px-1 justify-between">
              <Text className="text-[9px] font-black text-on-surface-variant uppercase tracking-widest leading-none">Riders Present Today</Text>
              <View className="bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                <Text className="text-[8px] font-black text-primary uppercase leading-tight">Live Sync</Text>
              </View>
            </View>

            <View className="bg-white/[0.03] border border-white/5 rounded-[2rem] p-4 mb-10">
              <View className="flex-row flex-wrap justify-between">
                {passengers.length === 0 ? (
                  <View className="w-full py-4 items-center">
                    <Text className="text-xs font-bold text-on-surface-variant opacity-40 italic">Empty Carpool Circle</Text>
                  </View>
                ) : passengers.map((p) => (
                  <MemberGridItem
                    key={p.id}
                    name={p.fullName.split(' ')[0]}
                    avatar={p.avatar}
                    status={attendance[p.id] || 'absent'}
                    weightage={p.fareWeightage}
                    onToggle={() => toggleAttendance(p.id)}
                  />
                ))}
              </View>
            </View>

            {/* Inputs Grouping */}
            <View className="space-y-8">
              {/* Fuel Price */}
              <View>
                <View className="flex-row justify-between items-center mb-3 px-1">
                  <Text className="text-[9px] font-black text-on-surface-variant uppercase tracking-widest">Fuel Price (PKR)</Text>
                  <Text className="text-[9px] font-black text-primary/60 uppercase tracking-tighter">Rs. {fuelPrice}</Text>
                </View>
                <View className="relative">
                  <TextInput
                    value={fuelPrice}
                    onChangeText={setFuelPrice}
                    keyboardType="numeric"
                    className="bg-slate-950/50 border border-white/5 rounded-2xl py-4 pl-6 pr-16 text-xl font-bold text-white"
                    cursorColor="#4edea3"
                  />
                  <View className="absolute right-6 top-1/2 -mt-2">
                    <Text className="text-[9px] font-black text-primary tracking-widest">PKR/L</Text>
                  </View>
                </View>
              </View>

              {/* Vehicle Consumption */}
              <View>
                <View className="flex-row justify-between items-center mb-3 px-1">
                  <Text className="text-[9px] font-black text-on-surface-variant uppercase tracking-widest">Vehicle Consumption</Text>
                  <Text className="text-[9px] font-black text-primary/60 uppercase tracking-tighter">{vehicleAvg} KM/L</Text>
                </View>
                <View className="relative">
                  <TextInput
                    value={vehicleAvg}
                    onChangeText={setVehicleAvg}
                    keyboardType="numeric"
                    className="bg-slate-950/50 border border-white/5 rounded-2xl py-4 pl-6 pr-16 text-xl font-bold text-white"
                    cursorColor="#4edea3"
                  />
                  <View className="absolute right-6 top-1/2 -mt-2">
                    <Text className="text-[9px] font-black text-primary tracking-widest">KM/L</Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Actions */}
            <View className="flex-row gap-3 mt-4">
              <TouchableOpacity
                disabled={alreadyLogged || isSubmitting || !fuelPrice || !vehicleAvg || !selectedMorningId || !selectedEveningId}
                onPress={handleSubmission}
                className="flex-1"
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={alreadyLogged ? ["#1e293b", "#0f172a"] : ["#4edea3", "#10b981"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  className="py-4 items-center justify-center rounded-[16px] overflow-hidden border border-primary/20"
                  style={!alreadyLogged ? { shadowColor: "#10b981", shadowOpacity: 0.2, shadowRadius: 8 } : {}}
                >
                  <Text className={`font-black text-[10px] uppercase tracking-widest ${alreadyLogged ? 'text-on-surface/40' : 'text-on-primary'}`}>
                    {isSubmitting ? "Logging..." : (alreadyLogged ? "Logged for Today" : "Log Daily Trip")}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleShareTicket}
                className="px-6 py-4 bg-white/5 items-center justify-center rounded-2xl border border-white/10"
                activeOpacity={0.7}
              >
                <Text className="text-[9px] font-bold text-on-surface/60 uppercase tracking-widest">Share Ticket</Text>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </ScrollView>

      <CustomAlert
        visible={alertConfig.visible}
        title={alertConfig.title}
        description={alertConfig.description}
        type={alertConfig.type}
        onConfirm={alertConfig.onConfirm}
      />
    </SafeAreaView>
  );
}
