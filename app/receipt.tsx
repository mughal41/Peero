import React, { useRef, useState } from "react";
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
import { router, useLocalSearchParams } from "expo-router";
import ViewShot from "react-native-view-shot";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import CustomAlert from "../components/CustomAlert";
import PeeroHeader from "../components/PeeroHeader";
import EmeraldGlow from "../components/EmeraldGlow";

const { width } = Dimensions.get("window");

export default function ReceiptScreen() {
  const params = useLocalSearchParams();
  const viewShotRef = useRef<ViewShot>(null);
  const [saving, setSaving] = useState(false);

  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    description: '',
    type: 'info' as 'success' | 'error' | 'warning' | 'info',
    onConfirm: () => {},
  });

  const showAlert = (title: string, description: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setAlertConfig({
      visible: true,
      title,
      description,
      type,
      onConfirm: () => setAlertConfig(prev => ({ ...prev, visible: false })),
    });
  };

  // Parse data from params
  const isPreview = params.preview === "true";
  const fare = params.fare || "0";
  const mRoute = params.mRoute || "N/A";
  const eRoute = params.eRoute || "N/A";
  const mDist = params.mDist || "0";
  const eDist = params.eDist || "0";
  const totalKm = params.totalKm || "0";
  const passengerCount = params.activeCount || "0";
  
  const passengers = params.passengers ? JSON.parse(params.passengers as string) : [];

  const handleSaveImage = async () => {
    try {
      setSaving(true);
      const uri = await viewShotRef.current?.capture?.();
      
      if (!uri) throw new Error("Failed to capture receipt image.");

      // Check permissions
      const { status, canAskAgain } = await MediaLibrary.requestPermissionsAsync();
      
      if (status === "granted") {
        await MediaLibrary.saveToLibraryAsync(uri);
        showAlert("Success", "Receipt has been successfully saved to your gallery!", "success");
      } else {
        // Fallback to Sharing if permission denied or rejected
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri);
        } else {
          showAlert("Permission Denied", "We need gallery access to save your receipt directly.", "error");
        }
      }
    } catch (error) {
      console.error(error);
      // Even on error, try sharing as a last resort
      try {
        const uri = await viewShotRef.current?.capture?.();
        if (uri && await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(uri);
        } else {
          showAlert("Error", "An unexpected error occurred while saving the receipt.", "error");
        }
      } catch (e) {
        showAlert("Error", "Could not capture or save the receipt.", "error");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* TopAppBar */}
      <PeeroHeader
        showBack
        brandingOnRight
      />

      <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
        {/* Receipt Header Text */}
        <View className="mb-8 items-center">
          <Text className="text-3xl font-extrabold text-on-surface tracking-tight">Boarding Pass</Text>
          <Text className="text-on-surface-variant text-sm font-medium mt-1">
            {isPreview ? "Digital Ticket for carpool sharing" : "Digital log for trip completion"}
          </Text>
        </View>

        {/* ViewShot for Image Capture */}
        <ViewShot ref={viewShotRef} options={{ format: "png", quality: 1.0 }}>
          {/* Boarding Pass Container */}
          <View className="bg-slate-900 rounded-[32px] overflow-hidden shadow-2xl border border-white/5 relative">
            
            {/* Top Section */}
            <View className="p-8">
              <View className="flex-row justify-between items-start mb-8">
                <View>
                  <Text className="text-[10px] font-black text-primary tracking-[2px] uppercase mb-1">Peero Connect</Text>
                  <Text className="text-2xl font-black text-white">#{Math.floor(1000 + Math.random() * 9000)}</Text>
                </View>
                <View className="w-12 h-12 bg-primary/10 rounded-xl items-center justify-center border border-primary/20">
                   <MaterialIcons name="commute" size={24} color="#4edea3" />
                </View>
              </View>

              <View className="flex-row justify-between items-center mb-8">
                <View className="flex-1">
                  <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Morning Leg</Text>
                  <Text className="text-lg font-bold text-white" numberOfLines={1}>{mRoute}</Text>
                  <Text className="text-xs text-primary/60 font-black mt-1">{mDist} KM</Text>
                </View>
                
                <View className="px-4 items-center">
                  <MaterialIcons name="sync-alt" size={20} color="#4edea3" />
                </View>

                <View className="flex-1 items-end">
                  <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Evening Leg</Text>
                  <Text className="text-lg font-bold text-white text-right" numberOfLines={1}>{eRoute}</Text>
                  <Text className="text-xs text-primary/60 font-black mt-1">{eDist} KM</Text>
                </View>
              </View>

              <View className="flex-row justify-between items-end">
                <View className="flex-1">
                  <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Date</Text>
                  <Text className="text-sm font-bold text-white">{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</Text>
                </View>
                <View className="flex-1 items-end">
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Total Distance</Text>
                    <Text className="text-sm font-black text-primary">{totalKm} KM</Text>
                </View>
              </View>
            </View>

            {/* Dotted Separator with Cuts */}
            <View className="flex-row items-center px-4 overflow-hidden h-6 relative">
              <View className="w-6 h-6 rounded-full bg-background absolute -left-3 border border-white/5" />
              <View className="flex-1 border-b border-white/10 border-dashed" />
              <View className="w-6 h-6 rounded-full bg-background absolute -right-3 border border-white/5" />
            </View>

            {/* Bottom Section */}
            <View className="p-8 pt-6">
              <View className="flex-row justify-between items-center mb-8">
                <View className="flex-1">
                  <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Riders Present ({passengerCount})</Text>
                  <View className="flex-row flex-wrap gap-2">
                    {passengers.map((p: any, idx: number) => (
                        <View key={p.id} className="w-8 h-8 rounded-full border border-primary/40 overflow-hidden bg-slate-800">
                             <Image 
                                source={p.avatar?.uri ? p.avatar : (typeof p.avatar === 'number' ? p.avatar : { uri: p.avatar })} 
                                className="w-full h-full" 
                                                        resizeMode="cover"
                        style={{ width: "100%", height: "100%" }}
                             />
                        </View>
                    ))}
                  </View>
                </View>
                <View className="items-end">
                  <Text className="text-[10px] font-black text-primary tracking-[2px] uppercase mb-1">Share / Person</Text>
                  <Text className="text-3xl font-black text-white">Rs. {fare}</Text>
                </View>
              </View>

              {/* QR Code */}
              <View className="items-center mb-4">
                 <View className="bg-white p-3 rounded-2xl items-center justify-center">
                    <MaterialIcons name="qr-code-2" size={100} color="#0c1324" />
                </View>
                <Text className="text-[8px] font-black text-primary/40 tracking-[3px] uppercase mt-4">Security Pass • PR-CONNECT-{Math.floor(Math.random()*900)}</Text>
              </View>
            </View>
          </View>
        </ViewShot>

        <View className="mt-8 mb-12">
            <TouchableOpacity 
                onPress={handleSaveImage}
                disabled={saving}
                className="w-full bg-primary py-5 rounded-2xl items-center shadow-xl mb-4"
            >
                <Text className="text-on-primary font-black text-xs uppercase tracking-widest">
                    {saving ? "Saving..." : "Save to Gallery"}
                </Text>
            </TouchableOpacity>
        </View>

        <View className="pb-12 items-center opacity-40">
           <Text className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Peero Premium • Digital Ticket</Text>
        </View>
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
