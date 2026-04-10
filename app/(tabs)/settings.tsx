import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Platform,
  StyleSheet,
  Dimensions
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialIcons } from "@expo/vector-icons";
import { router } from "expo-router";
import AsyncStorage from '@react-native-async-storage/async-storage';
import CustomAlert from "../../components/CustomAlert";
import { BlurView } from "expo-blur";
import PeeroHeader from "../../components/PeeroHeader";
import EmeraldGlow from "../../components/EmeraldGlow";
import GlowOrb from "../../components/GlowOrb";
import { exportBackup, importBackup } from "../../lib/backup";

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SETTINGS_KEY = 'global_settings';
const ROUTES_KEY = 'routes_data';
const USERS_KEY = 'users_data';
const ATTENDANCE_KEY = 'dash_attendance';
const HISTORY_KEY = 'dash_history';

export default function SettingsScreen() {
  const [vehicleAvg, setVehicleAvg] = useState("14.5");
  const [currency, setCurrency] = useState("PKR");
  const [inviteCode, setInviteCode] = useState("");
  
  const [alertConfig, setAlertConfig] = useState({
    visible: false,
    title: '',
    description: '',
    type: 'info' as 'success' | 'error' | 'warning' | 'info',
    onConfirm: () => {},
    onCancel: undefined as (() => void) | undefined,
    confirmText: 'Continue'
  });

  const showAlert = (
    title: string, 
    description: string, 
    type: 'success' | 'error' | 'warning' | 'info' = 'info', 
    onConfirm?: () => void,
    onCancel?: () => void,
    confirmText?: string
  ) => {
    setAlertConfig({
      visible: true,
      title,
      description,
      type,
      confirmText: confirmText || 'Continue',
      onCancel: onCancel ? () => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
        onCancel();
      } : undefined,
      onConfirm: () => {
        setAlertConfig(prev => ({ ...prev, visible: false }));
        if (onConfirm) onConfirm();
      }
    });
  };

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const stored = await AsyncStorage.getItem(SETTINGS_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.vehicleAvg) setVehicleAvg(parsed.vehicleAvg);
          if (parsed.currency) setCurrency(parsed.currency);
        }
      } catch (error) {
        console.error("Failed to load settings", error);
      }
    };
    loadSettings();
  }, []);

  const saveSettings = async (key: string, value: string) => {
    try {
      const stored = await AsyncStorage.getItem(SETTINGS_KEY);
      const parsed = stored ? JSON.parse(stored) : {};
      parsed[key] = value;
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(parsed));
    } catch (error) {
      console.error("Failed to save settings", error);
    }
  };

  const handleCurrencySelect = (selected: string) => {
    setCurrency(selected);
    saveSettings('currency', selected);
  };

  const handleVehicleAvgChange = (text: string) => {
    const numericValue = text.replace(/[^0-9.]/g, '');
    if ((numericValue.match(/\./g) || []).length > 1) return;
    if (numericValue.startsWith('.')) return;
    setVehicleAvg(numericValue);
  };

  const handleVehicleAvgBlur = () => {
    saveSettings('vehicleAvg', vehicleAvg || "14.5");
    if (!vehicleAvg) setVehicleAvg("14.5");
  };

  const handleJoinFleet = () => {
    if (inviteCode.trim() === "") {
      showAlert('Missing Code', 'Please enter a valid group link or invite code.', 'warning');
      return;
    }
    showAlert('Request Sent', 'Your request to join the group has been submitted to the admin for approval.', 'success');
    setInviteCode("");
  };

  const handleBackup = async () => {
    const result = await exportBackup();
    if (result.success) {
      showAlert('Backup Ready', result.message, 'success');
    } else {
      showAlert('Backup Failed', result.message, 'error');
    }
  };

  const handleRestore = () => {
    showAlert(
      'Restore Data',
      'This will overwrite all current passengers, routes, and history with the backup data. Are you sure?',
      'warning',
      async () => {
        const result = await importBackup();
        if (result.success) {
          showAlert('Restore Success', result.message, 'success');
        } else {
          showAlert('Restore Failed', result.message, 'error');
        }
      },
      () => { },
      "Restore Now"
    );
  };

  const handleFormatData = () => {
    showAlert(
      'System Hard Reset',
      'Are you absolutely sure? This will permanently purge all stored passengers, routes, and history.',
      'error',
      async () => {
        try {
          await AsyncStorage.multiRemove([ROUTES_KEY, USERS_KEY, ATTENDANCE_KEY, HISTORY_KEY, SETTINGS_KEY]);
        } catch (error) {
          console.error("Format Data Error", error);
        }
      },
      () => {},
      "Reset All Data"
    );
  };



  return (
    <SafeAreaView style={styles.container}>
      <EmeraldGlow />
      <PeeroHeader />

      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>Manage your app settings & secure your data.</Text>
        </View>

        <View style={styles.sectionContainer}>
          {/* Default Parameters */}
          <View style={styles.section}>
            <BlurView intensity={95} tint="dark" style={styles.blurCard}>
              <View style={styles.cardContent}>
                <GlowOrb color="#4edea3" size={120} style={{ top: -40, right: -40 }} />

                <View style={styles.headerRow}>
                  <View style={styles.iconBox}>
                    <MaterialIcons name="settings-suggest" size={24} color="#4edea3" />
                  </View>
                  <View style={styles.headerText}>
                    <Text style={styles.cardTitle}>Default Parameters</Text>
                    <Text style={styles.cardTag}>System Variables</Text>
                  </View>
                </View>
                
                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Vehicle Average (KM/L)</Text>
                  <View style={styles.inputRow}>
                    <TextInput
                      value={vehicleAvg}
                      onChangeText={handleVehicleAvgChange}
                      onBlur={handleVehicleAvgBlur}
                      keyboardType="numeric"
                      style={styles.textInput}
                      cursorColor="#4edea3"
                    />
                    <View style={styles.unitBox}>
                      <Text style={styles.unitText}>Liters</Text>
                    </View>
                  </View>
                </View>

                <View>
                  <Text style={styles.inputLabel}>Base Currency</Text>
                  <View style={styles.currencyRow}>
                    {['PKR', 'USD', 'EUR'].map((cur) => {
                      const isActive = currency === cur;
                      return (
                        <TouchableOpacity 
                          key={cur}
                          onPress={() => handleCurrencySelect(cur)}
                          style={[
                            styles.currencyItem,
                            isActive && styles.currencyItemActive
                          ]}
                        >
                          <Text style={[
                            styles.currencyText,
                            isActive && styles.currencyTextActive
                          ]}>{cur}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              </View>
            </BlurView>
          </View>

          {/* Join Group */}
          <View style={styles.section}>
            <BlurView intensity={95} tint="dark" style={styles.blurCard}>
              <View style={styles.cardContent}>
                <GlowOrb color="#60a5fa" size={120} style={{ top: -40, right: -40 }} />

                <View style={styles.headerRow}>
                  <View style={styles.iconBox}>
                    <MaterialIcons name="group-add" size={24} color="#60a5fa" />
                  </View>
                  <View style={styles.headerText}>
                    <Text style={styles.cardTitle}>Join Group</Text>
                    <Text style={[styles.cardTag, { color: '#60a5fa' }]}>Networking Module</Text>
                  </View>
                </View>
                <Text style={styles.description}>Enter a valid admin invite code to sync passenger flow logs directly to your device.</Text>
                
                <View style={styles.actionRow}>
                  <TextInput
                    value={inviteCode}
                    onChangeText={setInviteCode}
                    style={styles.actionInput}
                    placeholder="Ex: FLEET-X9Y2"
                    placeholderTextColor="rgba(187, 202, 191, 0.3)"
                    cursorColor="#60a5fa"
                  />
                  <TouchableOpacity onPress={handleJoinFleet} style={styles.actionButton}>
                    <Text style={styles.actionButtonText}>Connect</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </BlurView>
          </View>

          {/* Navigation Controls */}
          <View style={[styles.section, styles.navRow]}>
            <View style={styles.navItem}>
              <BlurView intensity={95} tint="dark" style={styles.blurCard}>
                <TouchableOpacity onPress={() => router.push('/routes')} activeOpacity={0.8} style={styles.navButton}>
                  <GlowOrb color="#4edea3" size={100} style={{ top: -30, right: -30 }} opacity={0.1} />
                  <View style={styles.navIconBox}>
                    <MaterialIcons name="route" size={22} color="#4edea3" />
                  </View>
                  <Text style={styles.navLabel}>Manage Routes</Text>
                  <Text style={styles.navSubLabel}>Control</Text>
                </TouchableOpacity>
              </BlurView>
            </View>

            <View style={styles.navItem}>
               <BlurView intensity={95} tint="dark" style={styles.blurCard}>
                <TouchableOpacity onPress={() => router.push('/members')} activeOpacity={0.8} style={styles.navButton}>
                  <GlowOrb color="#4edea3" size={100} style={{ top: -30, left: -30 }} opacity={0.1} />
                  <View style={styles.navIconBox}>
                    <MaterialIcons name="groups" size={22} color="#4edea3" />
                  </View>
                  <Text style={styles.navLabel}>Members</Text>
                  <Text style={styles.navSubLabel}>Network</Text>
                </TouchableOpacity>
              </BlurView>
            </View>
          </View>

           {/* System Insights */}
          <View style={styles.section}>
            <BlurView intensity={95} tint="dark" style={styles.blurCard}>
              <TouchableOpacity
                onPress={() => router.push('/analytics')}
                activeOpacity={0.8}
                style={styles.longNavButton}
              >
                <GlowOrb color="#4edea3" size={100} style={{ bottom: -40, right: -40 }} opacity={0.1} />
                <View style={styles.headerRow}>
                  <View style={styles.iconBox}>
                    <MaterialIcons name="insights" size={24} color="#4edea3" />
                  </View>
                  <View style={styles.headerText}>
                    <Text style={styles.cardTitle}>App Analytics</Text>
                    <Text style={styles.cardTag}>Performance & Reports</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={24} color="#ffffff30" />
                </View>
              </TouchableOpacity>
            </BlurView>
          </View>

          {/* Data Archival */}
          <View style={styles.section}>
            <BlurView intensity={95} tint="dark" style={styles.blurCard}>
              <View style={styles.cardContent}>
                <GlowOrb color="#ffffff" size={120} style={{ top: -40, right: -40 }} />
                
                <View style={styles.headerRow}>
                  <View style={styles.iconBox}>
                    <MaterialIcons name="cloud-sync" size={24} color="#fff" />
                  </View>
                  <View style={styles.headerText}>
                    <Text style={styles.cardTitle}>Data Archival</Text>
                    <Text style={styles.cardTag}>Save & Export</Text>
                  </View>
                </View>
                
                <View style={styles.backupRow}>
                  <TouchableOpacity onPress={handleBackup} activeOpacity={0.7} style={styles.backupItem}>
                    <View style={styles.backupIconBox}>
                      <MaterialIcons name="cloud-upload" size={22} color="#4edea3" />
                    </View>
                    <Text style={styles.backupLabel}>Export</Text>
                    <Text style={styles.backupSub}>Save Backup</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleRestore} activeOpacity={0.7} style={styles.backupItem}>
                    <View style={styles.backupIconBox}>
                      <MaterialIcons name="cloud-download" size={22} color="#60a5fa" />
                    </View>
                    <Text style={styles.backupLabel}>Restore</Text>
                    <Text style={styles.backupSub}>Load Backup</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </BlurView>
          </View>

        </View>
        
        {/* Factory Reset */}
        <View style={styles.footerAction}>
            <TouchableOpacity onPress={handleFormatData} style={styles.resetButton}>
                <Text style={styles.resetText}>Factory Reset Engine</Text>
            </TouchableOpacity>
        </View>

      </ScrollView>

      <CustomAlert 
        visible={alertConfig.visible}
        title={alertConfig.title}
        description={alertConfig.description}
        type={alertConfig.type}
        onConfirm={alertConfig.onConfirm}
        onCancel={alertConfig.onCancel}
        confirmText={alertConfig.confirmText}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0c1324' },
  scrollContent: { paddingBottom: 140, paddingTop: 20 },
  header: { marginBottom: 24, paddingHorizontal: 24 },
  title: { fontSize: 24, fontWeight: '800', color: '#ffffff', letterSpacing: -0.5 },
  subtitle: { fontSize: 12, color: '#bbcabf', marginTop: 4, opacity: 0.8, lineHeight: 18 },
  sectionContainer: { gap: 24 },
  section: { paddingHorizontal: 24 },
  blurCard: { borderRadius: 32, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.08)' },
  cardContent: { padding: 24, backgroundColor: 'rgba(15, 23, 42, 0.6)', position: 'relative', overflow: 'hidden' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 20 },
  iconBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  headerText: { flex: 1 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#ffffff' },
  cardTag: { fontSize: 10, fontWeight: '900', color: '#4edea3', textTransform: 'uppercase', letterSpacing: 2, marginTop: 2, opacity: 0.7 },
  inputGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 10, fontWeight: '900', color: '#bbcabf', textTransform: 'uppercase', letterSpacing: 3, marginBottom: 12, opacity: 0.7, paddingHorizontal: 4 },
  inputRow: { backgroundColor: 'rgba(2, 6, 23, 0.5)', borderRadius: 12, padding: 4, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' },
  textInput: { flex: 1, color: '#ffffff', fontSize: 14, fontWeight: '700', paddingHorizontal: 12, height: 36 },
  unitBox: { backgroundColor: 'rgba(78, 222, 163, 0.1)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(78, 222, 163, 0.15)' },
  unitText: { color: '#4edea3', fontSize: 8, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
  currencyRow: { flexDirection: 'row', gap: 8 },
  currencyItem: { flex: 1, paddingVertical: 14, alignItems: 'center', borderRadius: 16, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', backgroundColor: 'rgba(2, 6, 23, 0.4)' },
  currencyItemActive: { backgroundColor: 'rgba(78, 222, 163, 0.15)', borderColor: 'rgba(78, 222, 163, 0.3)' },
  currencyText: { fontSize: 12, fontWeight: '900', color: 'rgba(187, 202, 191, 0.7)', letterSpacing: 1 },
  currencyTextActive: { color: '#4edea3' },
  description: { color: '#bbcabf', fontSize: 13, marginBottom: 16, paddingHorizontal: 4, lineHeight: 20, opacity: 0.8 },
  actionRow: { backgroundColor: 'rgba(2, 6, 23, 0.5)', borderRadius: 12, padding: 4, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)', flexDirection: 'row', alignItems: 'center' },
  actionInput: { flex: 1, color: '#ffffff', fontSize: 14, fontWeight: '700', paddingHorizontal: 12, height: 36 },
  actionButton: { backgroundColor: 'rgba(96, 165, 250, 0.1)', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: 'rgba(96, 165, 250, 0.15)', borderStyle: 'solid' },
  actionButtonText: { color: '#60a5fa', fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 },
  navRow: { flexDirection: 'row', gap: 12 },
  navItem: { flex: 1 },
  navButton: { height: 120, padding: 20, backgroundColor: 'rgba(15, 23, 42, 0.6)', borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  navIconBox: { width: 44, height: 44, borderRadius: 16, backgroundColor: 'rgba(255, 255, 255, 0.05)', alignItems: 'center', justifyContent: 'center', marginBottom: 10, borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.1)' },
  navLabel: { fontSize: 14, fontWeight: '700', color: '#ffffff' },
  navSubLabel: { fontSize: 9, fontWeight: '900', color: 'rgba(78, 222, 163, 0.7)', textTransform: 'uppercase', letterSpacing: 2, marginTop: 2 },
  longNavButton: { padding: 24, backgroundColor: 'rgba(15, 23, 42, 0.6)' },
  backupRow: { flexDirection: 'row', gap: 12 },
  backupItem: { flex: 1, backgroundColor: 'rgba(2, 6, 23, 0.4)', borderRadius: 24, padding: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255, 255, 255, 0.05)' },
  backupIconBox: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255, 255, 255, 0.05)', alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  backupLabel: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  backupSub: { fontSize: 9, fontWeight: '900', color: 'rgba(187, 202, 191, 0.6)', textTransform: 'uppercase', letterSpacing: 1, marginTop: 2 },
  footerAction: { marginTop: 40, alignItems: 'center', marginBottom: 20 },
  resetButton: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 40, borderWidth: 1, borderColor: 'rgba(255, 78, 78, 0.2)', backgroundColor: 'rgba(255, 78, 78, 0.05)' },
  resetText: { color: 'rgba(255, 180, 171, 0.9)', fontSize: 9, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 3 },

});
