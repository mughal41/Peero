import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Platform
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { router, useLocalSearchParams } from "expo-router";
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomAlert from "../components/CustomAlert";
import PeeroHeader from "../components/PeeroHeader";
import EmeraldGlow from "../components/EmeraldGlow";

const ROUTES_KEY = 'routes_data';

export default function EditRouteScreen() {
  const { id } = useLocalSearchParams();
  const [routeName, setRouteName] = useState("");
  const [stops, setStops] = useState<string[]>([]);
  const [stopInput, setStopInput] = useState("");
  const [distance, setDistance] = useState("");
  const [mode, setMode] = useState<"morning" | "evening">("morning");
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    description: '',
    type: 'info' as 'success' | 'error' | 'warning' | 'info',
    onConfirm: () => {},
  });

  const showAlert = (title: string, description: string, type: 'success' | 'error' | 'warning' | 'info' = 'info', onConfirm?: () => void) => {
    setAlertConfig({
      visible: true,
      title,
      description,
      type,
      onConfirm: () => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
        if (onConfirm) onConfirm();
      }
    });
  };

  useEffect(() => {
    const loadRoute = async () => {
      const data = await AsyncStorage.getItem(ROUTES_KEY);
      const routes = data ? JSON.parse(data) : [];
      const route = routes.find((r: any) => r.id === id);
      
      if (route) {
        setRouteName(route.name);
        setStops(route.stops || []);
        setDistance(route.distance || "");
        setMode(route.mode || "morning");
      }
    };
    loadRoute();
  }, [id]);

  const addStop = () => {
    if (stopInput.trim()) {
      setStops([...stops, stopInput.trim()]);
      setStopInput("");
    }
  };

  const removeStop = (index: number) => {
    setStops(stops.filter((_, i) => i !== index));
  };

  const handleUpdate = async () => {
    if (!routeName.trim() || stops.length === 0 || !distance.trim()) {
      showAlert(
        'Incomplete Details', 
        'Please provide a Route Name, at least one Stop, and the Total Distance to save changes.', 
        'warning'
      );
      return;
    }

    try {
      const data = await AsyncStorage.getItem(ROUTES_KEY);
      const routes = data ? JSON.parse(data) : [];
      
      const updatedRoutes = routes.map((r: any) => 
        r.id === id 
          ? { ...r, name: routeName, stops, distance, mode, updatedAt: new Date().toISOString() }
          : r
      );
      
      await AsyncStorage.setItem(ROUTES_KEY, JSON.stringify(updatedRoutes));
      router.back();
    } catch (error) {
      console.error("Error updating route:", error);
    }
  };

  const handleDelete = async () => {
    showAlert(
      'Delete Route', 
      'Are you sure you want to permanently remove this route?', 
      'error',
      async () => {
        const data = await AsyncStorage.getItem(ROUTES_KEY);
        const routes = data ? JSON.parse(data) : [];
        const updatedRoutes = routes.filter((r: any) => r.id !== id);
        await AsyncStorage.setItem(ROUTES_KEY, JSON.stringify(updatedRoutes));
        router.back();
      }
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* TopAppBar */}
      <PeeroHeader showBack brandingOnRight />

      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Map Header Hero */}
        <View className="relative h-44 w-full rounded-[40px] overflow-hidden bg-slate-900 border border-white/5 mb-10">
          <Image
             source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGw0vyveaKuqklaY2UdRoCu_BaNmelGZ4X8M2xhuzhiMT65wn1HT54gQmTyAnHlVwvfnogUnIlIaem_l0sceCDwUcyTdZDgXAVtmcizqr2h9zriU_N339HKG1Vs7p3eiz0m2F0SLQxrsOOLzMyUiHK4MLyUUWqofmhakWCbw4TlfYh2FFKz8BzCP8roNj0YUrRpLdO2PYPBlaKP6hOy8pXxYspVBB7QkvpjWDaoR1G5gEf_8W0U75IcaAnQB6Dd-u23qC4XDRuzCXZ" }}
             className="w-full h-full opacity-30"
             resizeMode="cover"
          />
          <LinearGradient
            colors={["transparent", "rgba(12, 19, 36, 0.9)"]}
            className="absolute inset-0"
          />
          <View className="absolute bottom-6 left-6 flex-row items-center gap-3 px-4 py-2 rounded-full bg-black/40 border border-white/10">
            <View className="w-2 h-2 rounded-full bg-primary" />
            <Text className="text-[10px] font-black uppercase tracking-[2px] text-primary">Live Path Overview</Text>
          </View>
        </View>

        {/* Form Group */}
        <View className="gap-y-8 pb-32">
          {/* Route Identity */}
          <View>
            <Text className="text-on-surface-variant text-[10px] font-black uppercase tracking-[3px] px-1 mb-4 opacity-50">Route Identity</Text>
            <BlurView intensity={95} tint="dark" className="rounded-[1.8rem] overflow-hidden border border-white/10">
              <View className="p-1 bg-slate-900/60">
                <TextInput
                  value={routeName}
                  onChangeText={setRouteName}
                  className="w-full text-white font-bold text-base p-4"
                  placeholder="Route Name"
                  placeholderTextColor="rgba(187, 202, 191, 0.3)"
                  cursorColor="#4edea3"
                />
              </View>
            </BlurView>
          </View>

          {/* Route Stops */}
          <View>
            <Text className="text-on-surface-variant text-[10px] font-black uppercase tracking-[3px] px-1 mb-4 opacity-50">Transits & Stops</Text>
            <BlurView intensity={95} tint="dark" className="rounded-[2rem] overflow-hidden border border-white/10">
              <View className="p-6 bg-slate-900/60">
               <View className="gap-y-3 mb-6">
                 {stops.map((stop, index) => (
                   <View key={index} className="flex-row items-center gap-4 bg-slate-950/50 p-4 rounded-2xl border border-white/5">
                     <MaterialIcons name="trip-origin" size={18} color="#4edea3" style={{ opacity: 0.8 }} />
                     <Text className="text-sm font-bold flex-1 text-white">{stop}</Text>
                     <TouchableOpacity onPress={() => removeStop(index)}>
                       <MaterialIcons name="close" size={20} color="#ffb4ab" />
                     </TouchableOpacity>
                   </View>
                 ))}
               </View>
               
               <View className="flex-row items-center gap-3 bg-slate-950/50 rounded-2xl p-2 pr-4 border border-white/5">
                 <TextInput 
                   placeholder="Add new stop..."
                   placeholderTextColor="rgba(187, 202, 191, 0.3)"
                   className="flex-1 text-white font-medium text-sm px-4 py-2"
                   value={stopInput}
                   onChangeText={setStopInput}
                   onSubmitEditing={addStop}
                   cursorColor="#4edea3"
                 />
                 <TouchableOpacity onPress={addStop} className="w-10 h-10 bg-primary/20 rounded-xl items-center justify-center border border-primary/20">
                   <MaterialIcons name="add" size={24} color="#4edea3" />
                 </TouchableOpacity>
               </View>
              </View>
            </BlurView>
          </View>

          {/* Distance Meta */}
          <View>
            <Text className="text-on-surface-variant text-[10px] font-black uppercase tracking-[3px] px-1 mb-4 opacity-50">Metric Data</Text>
            <BlurView intensity={95} tint="dark" className="rounded-[1.8rem] overflow-hidden border border-white/10">
              <View className="p-5 bg-slate-900/60 flex-row items-center justify-between">
                <View className="flex-row items-center gap-4">
                  <View className="w-10 h-10 rounded-full bg-blue-500/10 items-center justify-center">
                    <MaterialIcons name="speed" size={20} color="#60a5fa" />
                  </View>
                  <Text className="text-sm font-bold text-white">Total Distance</Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <TextInput
                    placeholder="0.0"
                    keyboardType="numeric"
                    placeholderTextColor="rgba(187, 202, 191, 0.3)"
                    value={distance}
                    onChangeText={(text) => {
                      const numericValue = text.replace(/[^0-9.]/g, '');
                      if (numericValue.startsWith('.')) return;
                      if ((numericValue.match(/\./g) || []).length > 1) return;
                      setDistance(numericValue);
                    }}
                    className="text-right text-primary font-black text-xl w-20"
                    cursorColor="#4edea3"
                  />
                  <Text className="text-[10px] font-black text-primary opacity-50 uppercase">KM</Text>
                </View>
              </View>
            </BlurView>
          </View>
        </View>
      </ScrollView>

      {/* Actions Bar */}
      <View className="absolute bottom-0 left-0 right-0 p-8 pb-10 bg-background/80 backdrop-blur-xl border-t border-white/5 gap-y-4">
         <TouchableOpacity 
            activeOpacity={0.9} 
            className="w-full bg-primary py-5 rounded-3xl items-center border border-primary/20"
            onPress={handleUpdate}
         >
           <Text className="text-on-primary font-black text-lg tracking-widest uppercase">Update Route</Text>
         </TouchableOpacity>
         
         <TouchableOpacity 
            activeOpacity={0.7}
            className="w-full py-2 flex-row items-center justify-center gap-2"
            onPress={handleDelete}
         >
            <MaterialIcons name="delete-outline" size={18} color="#ffb4ab" />
            <Text className="text-[11px] font-bold uppercase tracking-[3px] text-error/60">Delete Route</Text>
         </TouchableOpacity>
      </View>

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
