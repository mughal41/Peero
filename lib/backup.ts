import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';

// ─── Constants ───────────────────────────────────────────────────────────────
const APP_SECRET = 'P33R0_S3CUR3_K3Y_2026';
const BACKUP_VERSION = 1;
const FILE_MAGIC = 'PEERO_BKP';

const STORAGE_KEYS = [
  'users_data',
  'routes_data',
  'dash_attendance',
  'dash_history',
  'global_settings',
];

// ─── Obfuscation Engine ──────────────────────────────────────────────────────

/**
 * XOR-based obfuscation using a key derived from the app secret + a salt.
 * This isn't military-grade encryption, but it prevents casual reading
 * of the backup file and detects tampering via checksum.
 */
function deriveKey(salt: string): string {
  return APP_SECRET + ':' + salt;
}

function xorTransform(data: string, key: string): string {
  let result = '';
  for (let i = 0; i < data.length; i++) {
    result += String.fromCharCode(
      data.charCodeAt(i) ^ key.charCodeAt(i % key.length)
    );
  }
  return result;
}

/**
 * Simple checksum — sum of all char codes mod a large prime.
 * Used to detect file corruption or tampering.
 */
function computeChecksum(data: string): number {
  let sum = 0;
  for (let i = 0; i < data.length; i++) {
    sum = (sum + data.charCodeAt(i) * (i + 1)) % 2147483647; // mod largest 32-bit prime
  }
  return sum;
}

// ─── Base64 helpers (React Native compatible) ────────────────────────────────

function utf8ToBase64(str: string): string {
  // Encode each char to handle full unicode range
  const encoded = encodeURIComponent(str).replace(
    /%([0-9A-F]{2})/g,
    (_, p1) => String.fromCharCode(parseInt(p1, 16))
  );
  return btoa(encoded);
}

function base64ToUtf8(b64: string): string {
  const decoded = atob(b64);
  const bytes = decoded
    .split('')
    .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
    .join('');
  return decodeURIComponent(bytes);
}

// ─── Export ──────────────────────────────────────────────────────────────────

export async function exportBackup(): Promise<{ success: boolean; message: string }> {
  try {
    // 1. Collect all data from AsyncStorage
    const snapshot: Record<string, any> = {};
    for (const key of STORAGE_KEYS) {
      const value = await AsyncStorage.getItem(key);
      snapshot[key] = value ? JSON.parse(value) : null;
    }

    // 2. Build the payload envelope
    const timestamp = new Date().toISOString();
    const salt = timestamp.replace(/[^0-9]/g, '');

    const payload = JSON.stringify({
      version: BACKUP_VERSION,
      magic: FILE_MAGIC,
      timestamp,
      data: snapshot,
    });

    // 3. Compute checksum BEFORE obfuscation
    const checksum = computeChecksum(payload);

    // 4. Obfuscate the payload
    const key = deriveKey(salt);
    const obfuscated = xorTransform(payload, key);

    // 5. Build the final file content — checksum header + salt + obfuscated body
    const fileContent = JSON.stringify({
      _peero: true,
      v: BACKUP_VERSION,
      s: salt,
      c: checksum,
      d: utf8ToBase64(obfuscated),
    });

    // 6. Handle Platform Specific Save
    const dateStr = new Date().toISOString().split('T')[0];
    const fileName = `peero_backup_${dateStr}.peero`;

    if (Platform.OS === 'web') {
      // WEB FALLBACK: Download file via blob
      const blob = new Blob([fileContent], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(url);
      return { success: true, message: 'Backup exported and download started!' };
    }

    // 7. Native Export (iOS/Android)
    const backupFile = new File(Paths.cache, fileName);
    await backupFile.write(fileContent);
    const filePath = backupFile.uri;

    const isAvailable = await Sharing.isAvailableAsync();
    if (isAvailable) {
      await Sharing.shareAsync(filePath, {
        mimeType: 'application/octet-stream',
        dialogTitle: 'Save Peero Backup',
        UTI: 'com.peero.backup',
      });
      return { success: true, message: 'Backup exported successfully. Save the .peero file somewhere safe!' };
    } else {
      return { success: false, message: 'Sharing is not available on this device.' };
    }
  } catch (error: any) {
    console.error('Export backup error:', error);
    return { success: false, message: `Export failed: ${error.message || 'Unknown error'}` };
  }
}

// ─── Import ──────────────────────────────────────────────────────────────────

export async function importBackup(): Promise<{ success: boolean; message: string }> {
  try {
    // 1. Pick the file
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*', // Allow all, validate internally
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { success: false, message: 'No file selected.' };
    }

    const fileUri = result.assets[0].uri;
    const fileName = result.assets[0].name || '';

    // Validate extension
    if (!fileName.toLowerCase().endsWith('.peero')) {
      return { success: false, message: 'Invalid file. Please select a .peero backup file.' };
    }

    // 2. Read file
    let fileContent: string;
    if (Platform.OS === 'web') {
      // Web assets are already in memory or handled via readAsStringAsync depending on source
      // but for document picker assets on web, they are usually data URIs or need fetching
      const response = await fetch(fileUri);
      fileContent = await response.text();
    } else {
      const backupFile = new File(fileUri);
      fileContent = await backupFile.text();
    }

    // 3. Parse the wrapper
    let wrapper: any;
    try {
      wrapper = JSON.parse(fileContent);
    } catch {
      return { success: false, message: 'Corrupted backup file. Could not parse contents.' };
    }

    if (!wrapper._peero || !wrapper.s || !wrapper.d || wrapper.c === undefined) {
      return { success: false, message: 'This is not a valid Peero backup file.' };
    }

    // 4. Decode and de-obfuscate
    const obfuscated = base64ToUtf8(wrapper.d);
    const key = deriveKey(wrapper.s);
    const decrypted = xorTransform(obfuscated, key);

    // 5. Verify checksum — detects tampering
    const checksum = computeChecksum(decrypted);
    if (checksum !== wrapper.c) {
      return {
        success: false,
        message: 'Security check failed. This backup file may have been tampered with or corrupted.',
      };
    }

    // 6. Parse the payload
    let payload: any;
    try {
      payload = JSON.parse(decrypted);
    } catch {
      return { success: false, message: 'Failed to decode backup data. File may be corrupted.' };
    }

    if (payload.magic !== FILE_MAGIC) {
      return { success: false, message: 'Invalid backup signature. File is not from Peero.' };
    }

    // 7. Restore all keys to AsyncStorage
    const data = payload.data;
    for (const key of STORAGE_KEYS) {
      if (data[key] !== null && data[key] !== undefined) {
        await AsyncStorage.setItem(key, JSON.stringify(data[key]));
      } else {
        await AsyncStorage.removeItem(key);
      }
    }

    const backupDate = new Date(payload.timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    return {
      success: true,
      message: `Data restored from backup created on ${backupDate}. Restart the app for changes to take full effect.`,
    };
  } catch (error: any) {
    console.error('Import backup error:', error);
    return { success: false, message: `Restore failed: ${error.message || 'Unknown error'}` };
  }
}
