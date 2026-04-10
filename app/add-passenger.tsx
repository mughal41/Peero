import React from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Pressable,
  Alert,
  Platform
} from "react-native";
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import CustomAlert from "../components/CustomAlert";
import PeeroHeader from "../components/PeeroHeader";
import EmeraldGlow from "../components/EmeraldGlow";

const USERS_KEY = 'users_data';

const avatars = [
  { id: "1", image: require("../assets/images/characterPortraits/pro_1.png") },
  { id: "2", image: require("../assets/images/characterPortraits/pro_2.png") },
  { id: "3", image: require("../assets/images/characterPortraits/pro_3.png") },
  { id: "4", image: require("../assets/images/characterPortraits/pro_4.png") },
  { id: "5", image: require("../assets/images/characterPortraits/pro_5.png") },
  { id: "6", image: require("../assets/images/characterPortraits/pro_6.png") },
  { id: "7", image: require("../assets/images/characterPortraits/pro_7.png") },
  { id: "8", image: require("../assets/images/characterPortraits/pro_8.png") },
  { id: "9", image: require("../assets/images/characterPortraits/pro_9.png") },
  { id: "10", image: require("../assets/images/characterPortraits/pro_10.png") },
  { id: "11", image: require("../assets/images/characterPortraits/pro_11.png") },
  { id: "12", image: require("../assets/images/characterPortraits/pro_12.png") },
];

export default function AddPassengerScreen() {
  const params = useLocalSearchParams();
  const onboarding = params.onboarding === 'true';

  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [fareWeightage, setFareWeightage] = useState('Full');

  const [avatar, setAvatar] = useState(avatars[0].image);
  const [selectedAvatarId, setSelectedAvatarId] = useState("1");
  const [customAvatar, setCustomAvatar] = useState<string | null>(null);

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

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
    });

    if (!result.canceled) {
      const sourceUri = result.assets[0].uri;
      
      // Copy to permanent location to prevent losing it on app restart
      try {
        const fileName = `avatar_${Date.now()}.jpg`;
        const sourceFile = new File(sourceUri);
        const destFile = new File(Paths.document, fileName);
        
        await sourceFile.copy(destFile);
        const destUri = destFile.uri;
        
        setCustomAvatar(destUri);
        setSelectedAvatarId("custom");
        setAvatar(destUri);
      } catch (error) {
        console.error("Error saving image:", error);
        showAlert('Error', 'Failed to save selected image', 'error');
      }
    }
  };

  const handleSave = async () => {
    if (!fullName.trim() || !designation.trim()) {
      showAlert('Validation', 'Full Name and Destination required!', 'warning');
      return;
    }

    try {
      const data = await AsyncStorage.getItem(USERS_KEY);
      const users = data ? JSON.parse(data) : [];

      const newUser = {
        id: Date.now().toString(),
        fullName: fullName.trim(),
        designation: designation.trim(),
        fareWeightage,
        avatar: avatar || customAvatar, // ✅ FIX: ensure avatar is saved
        active: true,
        verified: true,
        pending: false,
      };

      users.push(newUser);
      await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));

      if (onboarding) {
        await AsyncStorage.setItem('hasOnboarded', 'true');
      }

      showAlert(
        'Success', 
        onboarding ? 'Onboarding Complete!' : 'Passenger added successfully', 
        'success',
        () => router.replace('/(tabs)/members')
      );
    } catch (error) {
      showAlert('Error', 'Could not save passenger', 'error');
    }
  };

  const handleFinishSetup = async () => {
    await AsyncStorage.setItem('hasOnboarded', 'true');
    router.replace('/(tabs)');
  };

  const handleBack = () => {
    if (onboarding) {
       router.replace("/create-route?mode=evening&onboarding=true");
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
      <PeeroHeader showBack brandingOnRight onBackPress={handleBack} />

      <ScrollView 
        className="flex-1 px-6 pt-6" 
        contentContainerStyle={{ paddingBottom: 160 }} 
        showsVerticalScrollIndicator={false}
      >
              <View className="mb-6 px-6">
          <Text className="text-2xl font-extrabold text-white tracking-tight">Add Passenger</Text>
          {/*<Text className="text-on-surface-variant text-xs font-medium mt-1 leading-relaxed opacity-80 pr-4"></Text>*/}
        </View>
        {/* Avatar Selection */}
        <View className="mb-10">
          <View className="flex-row justify-between items-end mb-4">
            <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">
              Identify Passenger
            </Text>
            <Text className="text-[10px] text-primary/60 font-black tracking-widest">
              STEP 01
            </Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="py-2 gap-x-4">
            {avatars.map((avatarItem) => {
              const isSelected = avatarItem.id === selectedAvatarId;

              return (
                <TouchableOpacity
                  key={avatarItem.id}
                  activeOpacity={0.8}
                  className={`h-16 w-16 rounded-2xl p-[2px] ${isSelected ? "bg-primary border-2 border-primary" : "bg-transparent"}`}
                  onPress={() => {
                    setSelectedAvatarId(avatarItem.id);
                    setCustomAvatar(null);
                    setAvatar(avatarItem.image);
                  }}
                >
                   <View className="w-full h-full rounded-[14px] overflow-hidden bg-slate-900">
                      <Image
                        source={avatarItem.image}
                        className={`w-full h-full ${!isSelected && "opacity-60"}`}
                        resizeMode="cover"
                        style={{ width: "100%", height: "100%" }}
                      />
                   </View>
                   {isSelected && (
                      <View className="absolute -top-1 -right-1 bg-primary w-5 h-5 rounded-full items-center justify-center border-2 border-surface">
                        <MaterialIcons name="check" size={12} color="#003824" />
                      </View>
                   )}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity
              className="w-16 h-16 rounded-full border-2 border-dashed border-white/10 items-center justify-center"
              onPress={pickImage}
            >
              <MaterialIcons name="add" size={24} color="#4edea3" />
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Journey Details Form */}
        <View className="mb-10 gap-y-6">

          <View className="flex-row justify-between items-end mb-4">
            <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">
              Journey Details
            </Text>
            <Text className="text-[10px] text-primary/60 font-black tracking-widest">
              STEP 02
            </Text>
          </View>

          <View className="relative">
            <Text className="absolute -top-2 left-4 px-2 bg-background text-[10px] font-bold text-primary tracking-widest z-10">
              FULL NAME
            </Text>

            <View className="bg-slate-950/50 rounded-2xl p-4 flex-row items-center border border-white/5 shadow-inner">
              <MaterialIcons name="person" size={20} color="#4edea3" className="mr-3" />
              <TextInput
                placeholder="Enter passenger name"
                placeholderTextColor="#3a485b"
                className="flex-1 text-white font-medium text-sm"
                value={fullName}
                onChangeText={setFullName}
                cursorColor="#4edea3"
              />
            </View>
          </View>

          <View className="relative">
            <Text className="absolute -top-2 left-4 px-2 bg-background text-[10px] font-bold text-primary tracking-widest z-10">
              DESTINATION
            </Text>

            <View className="bg-slate-950/50 rounded-2xl p-4 flex-row items-center border border-white/5 shadow-inner">
              <MaterialIcons name="near-me" size={20} color="#4edea3" className="mr-3" />
              <TextInput
                placeholder="Where to?"
                placeholderTextColor="#3a485b"
                className="flex-1 text-white font-medium text-sm"
                value={designation}
                onChangeText={setDesignation}
                cursorColor="#4edea3"
              />
            </View>
          </View>

        </View>

        {/* Fare Structure */}
        <View className="mb-12">
          <View className="flex-row justify-between items-end mb-4">
            <Text className="text-xs font-bold text-on-surface-variant uppercase tracking-widest px-1">
              Fare Structure
            </Text>
            <Text className="text-[10px] text-primary/60 font-black tracking-widest">
              STEP 03
            </Text>
          </View>

          <View className="bg-slate-950/50 p-2 rounded-2xl flex-row gap-2 shadow-inner border border-white/5">

            {/* FULL FARE */}
            <TouchableOpacity
              className={`flex-1 py-4 items-center justify-center rounded-xl flex-row gap-2 ${
                fareWeightage === "Full" ? "bg-primary" : "bg-transparent"
              }`}
              onPress={() => setFareWeightage("Full")}
            >
              <MaterialIcons
                name="payments"
                size={18}
                color={fareWeightage === "Full" ? "#003824" : "#3a485b"}
              />

              <Text
                className={`font-bold text-sm ${
                  fareWeightage === "Full"
                    ? "text-on-primary"
                    : "text-on-surface-variant"
                }`}
              >
                Full Fare
              </Text>
            </TouchableOpacity>

            {/* HALF FARE */}
            <TouchableOpacity
              className={`flex-1 py-4 items-center justify-center rounded-xl flex-row gap-2 ${
                fareWeightage === "Half" ? "bg-primary" : "bg-transparent"
              }`}
              onPress={() => setFareWeightage("Half")}
            >
              <MaterialIcons
                name="money-off"
                size={18}
                color={fareWeightage === "Half" ? "#003824" : "#3a485b"}
              />

              <Text
                className={`font-bold text-sm ${
                  fareWeightage === "Half"
                    ? "text-on-primary"
                    : "text-on-surface-variant"
                }`}
              >
                Half Fare
              </Text>
            </TouchableOpacity>

          </View>
        </View>

        {/* Register Button */}
        <View className="pb-24">
          <TouchableOpacity
            activeOpacity={0.9}
            className="w-full bg-primary py-5 rounded-2xl items-center z-50 border border-primary/20"
            onPress={() => {
              console.log("Register Passenger button pressed");
              handleSave();
            }}
          >
            <Text className="text-on-primary font-black text-lg tracking-widest uppercase">
              {onboarding ? "Complete Setup" : "Add Member"}
            </Text>
          </TouchableOpacity>

          {onboarding && (
            <TouchableOpacity
              activeOpacity={0.7}
              className="w-full py-4 mt-2 border border-dashed border-white/10 rounded-2xl items-center justify-center"
              onPress={handleFinishSetup}
            >
              <Text className="text-on-surface-variant font-bold text-xs uppercase tracking-widest opacity-60">
                Skip & Finish
              </Text>
            </TouchableOpacity>
          )}

          <Text className="text-center text-[10px] text-on-surface-variant/40 mt-4 font-bold uppercase tracking-[2px]">
            Validated by Peero Core Security
          </Text>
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