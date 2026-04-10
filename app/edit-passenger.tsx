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
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { File, Paths } from 'expo-file-system';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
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

export default function EditPassengerScreen() {
    const { id } = useLocalSearchParams();
  const [fullName, setFullName] = useState('');
  const [designation, setDesignation] = useState('');
  const [fareWeightage, setFareWeightage] = useState('Full');
  const [avatar, setAvatar] = useState<any>(null);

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
    const loadUser = async () => {
      const data = await AsyncStorage.getItem(USERS_KEY);
      const users = data ? JSON.parse(data) : [];
      const user = users.find((item: any) => item.id === id);

      if (user) {
        setFullName(user.fullName);
        setDesignation(user.designation);
        setFareWeightage(user.fareWeightage);
        setAvatar(user.avatar);
      }
    };

    loadUser();
  }, [id]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
    });

    if (!result.canceled) {
      const sourceUri = result.assets[0].uri;
      try {
        const fileName = `avatar_${Date.now()}.jpg`;
        const sourceFile = new File(sourceUri);
        const destFile = new File(Paths.document, fileName);
        
        await sourceFile.copy(destFile);
        setAvatar(destFile.uri);
      } catch (error) {
        console.error("Error saving image:", error);
        showAlert('Error', 'Failed to save selected image', 'error');
      }
    }
  };

  const handleDelete = async () => {
    showAlert(
      'Remove Passenger',
      'Are you sure you want to remove this passenger? This action cannot be undone.',
      'error',
      async () => {
        const data = await AsyncStorage.getItem(USERS_KEY);
        const users = data ? JSON.parse(data) : [];
        const updatedUsers = users.filter((item: any) => item.id !== id);
        await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
        router.replace('/(tabs)/members');
      }
    );
  };

  const handleUpdate = async () => {
    if (!fullName.trim() || !designation.trim()) {
      showAlert('Update Forbidden', 'Full Name and Destination are required to save changes.', 'warning');
      return;
    }

    const data = await AsyncStorage.getItem(USERS_KEY);
    const users = data ? JSON.parse(data) : [];

    const updatedUsers = users.map((item: any) =>
      item.id === id
        ? { ...item, fullName, designation, fareWeightage, avatar }
        : item
    );

    await AsyncStorage.setItem(USERS_KEY, JSON.stringify(updatedUsers));
    
    showAlert(
      'Updated', 
      'User Record Updated', 
      'success',
      () => router.replace('/(tabs)/members')
    );
  };

  const handleBack = () => router.back();

  return (
    <SafeAreaView className="flex-1 bg-background">
      <EmeraldGlow />
      {/* TopAppBar */}
      <PeeroHeader showBack brandingOnRight onBackPress={handleBack} />

      <ScrollView className="flex-1 px-6 pt-6" contentContainerStyle={{ paddingBottom: 100 }} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View className="mb-4">
          <Text className="text-3xl font-extrabold text-on-surface tracking-tight">Edit Passenger</Text>
        </View>

        {/* Avatar Section */}
        <View className="mb-10 items-center">
          <View className="relative">
            <View className="absolute -inset-8 bg-primary/20 rounded-full" style={{ filter: 'blur(30px)' } as any} />
            <LinearGradient
              colors={["#4edea3", "#10b981"]}
              className="h-32 w-32 p-1"
              style={{ borderRadius: 64, overflow: 'hidden' }}
            >
              <BlurView intensity={20} tint="dark" className="h-full w-full rounded-full overflow-hidden border-4 border-surface bg-slate-900/40">
                {avatar ? (
                  <Image
                    source={typeof avatar === 'object' && 'uri' in avatar ? avatar : (typeof avatar === 'number' ? avatar : { uri: avatar })}
                    className="w-full h-full"
                    style={{ width: "100%", height: "100%" }}
                    resizeMode="cover"
                  />
                ) : null}
              </BlurView>
            </LinearGradient>
            <TouchableOpacity className="absolute bottom-0 right-0 h-10 w-10 bg-primary rounded-full items-center justify-center border-4 border-surface" onPress={pickImage}>
              <MaterialIcons name="edit" size={16} color="#003824" />
            </TouchableOpacity>
          </View>
          
          <ScrollView 
             horizontal 
             showsHorizontalScrollIndicator={false} 
             className="py-6 w-full"
             contentContainerStyle={{ gap: 16, paddingHorizontal: 20 }}
          >
            {avatars.map((avatarItem) => {
              const isSelected = avatarItem.image === avatar;
              return (
                <TouchableOpacity 
                  key={avatarItem.id} 
                  className={`h-16 w-16 rounded-2xl p-[2px] ${isSelected ? "bg-primary border-2 border-primary" : "bg-transparent"}`}
                  onPress={() => setAvatar(avatarItem.image)}
                >
                   <View className="w-full h-full rounded-[14px] overflow-hidden bg-slate-800">
                    <Image source={avatarItem.image} className={`w-full h-full ${!isSelected && "opacity-60"}`} resizeMode="cover"
                        style={{ width: "100%", height: "100%" }}/>
                  </View>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>

        {/* Inputs */}
        <View className="gap-y-6">
          <View>
            <Text className="text-on-surface-variant font-bold text-[10px] uppercase tracking-[0.15em] px-1 mb-2">Full Name</Text>
            <View className="bg-slate-950/50 rounded-2xl p-1 border border-white/5">
               <TextInput
                  placeholder="Enter passenger name"
                  className="w-full text-white font-medium text-sm p-4"
                  placeholderTextColor="#3a485b"
                  value={fullName}
                  onChangeText={setFullName}
                  cursorColor="#4edea3"
               />
            </View>
          </View>

          <View>
            <Text className="text-on-surface-variant font-bold text-[10px] uppercase tracking-[0.15em] px-1 mb-2">Destination</Text>
            <View className="bg-slate-950/50 rounded-2xl p-1 border border-white/5 flex-row items-center">
               <MaterialIcons name="location-on" size={20} color="#4edea3" className="ml-4" />
               <TextInput
                  placeholder="Where to?"
                  className="flex-1 text-white font-medium text-sm p-4"
                  placeholderTextColor="#3a485b"
                  value={designation}
                  onChangeText={setDesignation}
                  cursorColor="#4edea3"
               />
            </View>
          </View>

          <View>
            <Text className="text-on-surface-variant font-bold text-[10px] uppercase tracking-[0.15em] px-1 mb-2">Fare Weightage</Text>
            <View className="flex-row gap-4">
               <TouchableOpacity 
                  className={`flex-1 py-4 rounded-xl flex-row items-center justify-center gap-2 ${fareWeightage === 'Full' ? "bg-primary" : "bg-slate-950/50 border border-white/5"}`} 
                  onPress={() => setFareWeightage('Full')}
               >
                  <MaterialIcons name="check-circle" size={18} color={fareWeightage === 'Full' ? "#003824" : "#4edea3"} />
                  <Text className={`font-bold ${fareWeightage === 'Full' ? "text-on-primary" : "text-on-surface-variant"}`}>Full</Text>
               </TouchableOpacity>
               <TouchableOpacity 
                  className={`flex-1 py-4 rounded-xl flex-row items-center justify-center gap-2 ${fareWeightage === 'Half' ? "bg-primary" : "bg-slate-950/50 border border-white/5"}`} 
                  onPress={() => setFareWeightage('Half')}
               >
                  <MaterialIcons name="check-circle" size={18} color={fareWeightage === 'Half' ? "#003824" : "#4edea3"} />
                  <Text className={`font-bold ${fareWeightage === 'Half' ? "text-on-primary" : "text-on-surface-variant"}`}>Half</Text>
               </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Actions */}
        <View className="pt-10 pb-24 gap-y-4">
           <TouchableOpacity activeOpacity={0.9} className="w-full bg-primary py-5 rounded-2xl items-center border border-primary/20" onPress={handleUpdate}>
             <Text className="text-on-primary font-black text-lg tracking-tight uppercase">Update Member</Text>
           </TouchableOpacity>
           <TouchableOpacity 
             activeOpacity={0.7}
             className="w-full py-4 flex-row items-center justify-center gap-2"
             onPress={handleDelete}
           >
              <MaterialIcons name="person-remove" size={18} color="#ffb4ab" />
              <Text className="text-error font-bold text-sm">Delete Member</Text>
           </TouchableOpacity>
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
