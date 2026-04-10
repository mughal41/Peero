import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Pressable,
  Platform,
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

export default function CreateRouteScreen() {
  const params = useLocalSearchParams();
  const mode = (params.mode as "morning" | "evening") || "morning";
  const onboarding = params.onboarding === "true";

  const [routeName, setRouteName] = useState("");
  const [stops, setStops] = useState<string[]>([]);
  const [stopInput, setStopInput] = useState("");
  const [distance, setDistance] = useState("");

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
    const hydrateData = async () => {
      if (!onboarding) return;
      try {
        const existingData = await AsyncStorage.getItem(ROUTES_KEY);
        const routes = existingData ? JSON.parse(existingData) : [];
        const currentRoute = routes.find((r: any) => r.mode === mode);
        
        if (currentRoute) {
          setRouteName(currentRoute.name || "");
          setStops(currentRoute.stops || []);
          setDistance(currentRoute.distance || "");
        }
      } catch (error) {
        console.error("Error hydrating route data:", error);
      }
    };
    hydrateData();
  }, [mode, onboarding]);

  const addStop = () => {
    if (stopInput.trim()) {
      setStops([...stops, stopInput.trim()]);
      setStopInput("");
    }
  };

  const removeStop = (index: number) => {
    setStops(stops.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!routeName.trim() || stops.length === 0 || !distance.trim()) {
      showAlert(
        'Incomplete Details', 
        'Please provide a Route Name, at least one Stop, and the Total Distance to proceed.', 
        'warning'
      );
      return;
    }

    const routeData = {
      id: Date.now().toString() + "_" + mode,
      name: routeName,
      mode: mode,
      stops: stops,
      distance: distance,
      type: "Standard",
      active: true,
      updatedAt: new Date().toISOString()
    };

    try {
      // Load existing routes
      const existingData = await AsyncStorage.getItem(ROUTES_KEY);
      const routes = existingData ? JSON.parse(existingData) : [];
      
      // Update or add new route
      let updatedRoutes = [];
      if (onboarding) {
        const otherRoutes = routes.filter((r: any) => r.mode !== mode);
        updatedRoutes = [...otherRoutes, routeData];
      } else {
        updatedRoutes = [...routes, routeData];
      }
      
      await AsyncStorage.setItem(ROUTES_KEY, JSON.stringify(updatedRoutes));

      if (onboarding) {
        if (mode === "morning") {
          router.replace("/create-route?mode=evening&onboarding=true");
        } else {
          router.replace("/add-passenger?onboarding=true");
        }
      } else {
        router.back();
      }
    } catch (error) {
      console.error("Error saving route:", error);
    }
  };

  const handleBack = () => {
    if (onboarding) {
      if (mode === "morning") {
        router.replace("/OnboardingScreen");
      } else {
        router.replace("/create-route?mode=morning&onboarding=true");
      }
    } else {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace("/(tabs)/members");
      }
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* TopAppBar */}
      <PeeroHeader
        showBack
        brandingOnRight
        onBackPress={handleBack}
        subtitle={onboarding ? `Step ${mode === 'morning' ? '1' : '2'} of 3` : undefined}
      />

      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Step Indicator */}
        {onboarding && (
          <View className="flex-row gap-3 mb-8">
            <View className={`h-1.5 flex-1 rounded-full ${mode === 'morning' || mode === 'evening' ? 'bg-primary border border-primary/20' : 'bg-white/10'}`} />
            <View className={`h-1.5 flex-1 rounded-full ${mode === 'evening' ? 'bg-primary border border-primary/20' : 'bg-white/10'}`} />
            <View className="h-1.5 flex-1 rounded-full bg-white/10" />
          </View>
        )}

        {/* Hero Visual Section */}
        <View className="relative w-full h-44 rounded-[40px] overflow-hidden bg-slate-900 mb-10 border border-white/5">
          <Image
            source={{ uri: "https://lh3.googleusercontent.com/aida-public/AB6AXuCgXN3t9ZZ4VxOWNC4pSTVZTP9B3qrxiQoqeFSSDA6PtCTXaO68hiC7Ns7bTFimBo6w7yBVwe8iZSBmggFJmehnsfQxrJnNvTu7dH24uKsjZlunuzLaRL41zMyQqHZ-pmUl9GiQcrhpKKL7-aUDVQTSdEUkitn8BZEWpXvuBY8Byuu3IElC690-h9ZjSz7-j4o96u68mTLPMA1_DX8hFKRf1YUerXkKeKli63PDyAkGi33zYruGsWnqfFUdqISa3ydbPiTZnlx2JXKH" }}
            className="w-full h-full opacity-40"
            resizeMode="cover"
          />
          <LinearGradient
            colors={["transparent", "rgba(12, 19, 36, 0.9)"]}
            className="absolute inset-0"
          />
          <View className="absolute bottom-6 left-6">
            <Text className="text-primary font-bold tracking-[3px] text-[10px] uppercase mb-2">Navigation Node</Text>
            <Text className="text-on-surface font-black text-3xl tracking-tighter">
              {mode === 'morning' ? 'Morning Journey' : 'Evening Return'}
            </Text>
          </View>
        </View>

        {/* Form Section */}
        <View className="gap-y-8 pb-32">
          {/* Route Identity */}
          <View>
            <Text className="text-on-surface-variant text-[10px] font-black uppercase tracking-[3px] px-1 mb-4 opacity-50">Route Identity</Text>
            <BlurView intensity={95} tint="dark" className="rounded-[1.8rem] overflow-hidden border border-white/10">
              <View className="p-1 bg-slate-900/60">
                <View className="flex-row items-center">
                  <View className="w-12 h-12 items-center justify-center">
                    <MaterialIcons name="alt-route" size={20} color="#4edea3" />
                  </View>
                  <TextInput
                    placeholder={mode === 'morning' ? "e.g. Office Drop-off" : "e.g. Home Return"}
                    placeholderTextColor="rgba(187, 202, 191, 0.3)"
                    value={routeName}
                    onChangeText={setRouteName}
                    className="flex-1 text-white font-bold text-base p-4"
                    cursorColor="#4edea3"
                  />
                </View>
              </View>
            </BlurView>
          </View>

          {/* Route Stops */}
          <View>
             <Text className="text-on-surface-variant text-[10px] font-black uppercase tracking-[3px] px-1 mb-4 opacity-50">Logistics & Stops</Text>
             <BlurView intensity={95} tint="dark" className="rounded-[2rem] overflow-hidden border border-white/10">
               <View className="p-6 bg-slate-900/60">
                <View className="flex-row flex-wrap gap-2 mb-6">
                   {stops.map((stop, index) => (
                    <View key={index} className="flex-row items-center gap-2 bg-primary/10 px-4 py-2 rounded-2xl border border-primary/20">
                      <Text className="text-xs font-bold text-primary">{stop}</Text>
                      <TouchableOpacity onPress={() => removeStop(index)}>
                        <MaterialIcons name="close" size={14} color="#4edea3" />
                      </TouchableOpacity>
                    </View>
                   ))}
                </View>
                <View className="flex-row items-center gap-3 bg-slate-950/50 rounded-2xl p-2 pr-4 border border-white/5">
                   <TextInput 
                     placeholder="Type stop name..."
                     placeholderTextColor="rgba(187, 202, 191, 0.3)"
                     className="flex-1 text-white font-medium text-sm px-4 py-2"
                     value={stopInput}
                     onChangeText={setStopInput}
                     onSubmitEditing={addStop}
                     cursorColor="#4edea3"
                   />
                   <TouchableOpacity onPress={addStop} className="w-10 h-10 bg-primary rounded-xl items-center justify-center border border-primary/20">
                     <MaterialIcons name="add" size={24} color="#003824" />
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

      {/* Persistence Action */}
      <View className="absolute bottom-0 left-0 right-0 p-8 pb-10 bg-background/80 backdrop-blur-xl border-t border-white/5">
        <TouchableOpacity 
          activeOpacity={0.9} 
          className={`w-full py-5 rounded-3xl flex-row items-center justify-center gap-3 border border-primary/20 ${routeName && stops.length > 0 && distance ? 'bg-primary' : 'bg-white/5'}`}
          onPress={handleSave}
        >
          <MaterialIcons name={onboarding && mode === 'morning' ? "arrow-forward" : "check-circle"} size={22} color={routeName && stops.length > 0 && distance ? "#003824" : "#4edea3"} />
          <Text className={`font-black text-lg tracking-widest uppercase ${routeName && stops.length > 0 && distance ? 'text-on-primary' : 'text-on-surface-variant/40'}`}>
            {onboarding ? (mode === 'morning' ? "Continue" : "Confirm & Save") : "Update Route"}
          </Text>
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
