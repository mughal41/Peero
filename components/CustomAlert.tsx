import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { BlurView } from 'expo-blur';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface CustomAlertProps {
  visible: boolean;
  title: string;
  description: string;
  onConfirm: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  type?: 'success' | 'error' | 'warning' | 'info';
}

export default function CustomAlert({
  visible,
  title,
  description,
  onConfirm,
  onCancel,
  confirmText = "Continue",
  cancelText = "Dismiss",
  type = 'info'
}: CustomAlertProps) {
  
  const getStyleData = () => {
    switch (type) {
      case 'success': 
        return { 
          icon: 'check-circle' as const, 
          primaryColor: '#10b981', 
          gradient: ['#10b981', '#059669'], 
          iconBg: 'rgba(16, 185, 129, 0.15)',
          buttonText: '#ffffff'
        };
      case 'error': 
        return { 
          icon: 'error' as const, 
          primaryColor: '#e15a5a', 
          gradient: ['#e15a5a', '#b91c1c'], 
          iconBg: 'rgba(225, 90, 90, 0.15)',
          buttonText: '#ffffff'
        };
      case 'warning': 
        return { 
          icon: 'warning' as const, 
          primaryColor: '#fbbf24', 
          gradient: ['#fbbf24', '#d97706'], 
          iconBg: 'rgba(251, 191, 36, 0.15)',
          buttonText: '#ffffff'
        };
      case 'info':
      default: 
        return { 
          icon: 'info' as const, 
          primaryColor: '#60a5fa', 
          gradient: ['#60a5fa', '#2563eb'], 
          iconBg: 'rgba(96, 165, 250, 0.15)',
          buttonText: '#ffffff'
        };
    }
  };

  const styleData = getStyleData();

  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <BlurView intensity={30} tint="dark" style={StyleSheet.absoluteFill} />
        
        <View style={styles.card}>
          
          <View 
            style={[styles.ambientGlow, { 
              backgroundColor: styleData.primaryColor,
              shadowColor: styleData.primaryColor
            }]} 
          />

          <View style={[styles.iconContainer, { backgroundColor: styleData.iconBg }]}>
             <MaterialIcons name={styleData.icon} size={48} color={styleData.primaryColor} />
          </View>
          
          <View style={styles.contentContainer}>
            <Text style={styles.titleText}>
              {title}
            </Text>
            <Text style={styles.descriptionText}>
              {description}
            </Text>
          </View>

          <View style={styles.actionContainer}>
            <TouchableOpacity 
              activeOpacity={0.8}
              onPress={onConfirm}
              style={styles.primaryButton}
            >
              <LinearGradient
                colors={styleData.gradient as [string, string]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Text style={[styles.primaryButtonText, { color: styleData.buttonText }]}>
                {confirmText}
              </Text>
            </TouchableOpacity>

            {onCancel && (
              <TouchableOpacity 
                activeOpacity={0.8}
                onPress={onCancel}
                style={styles.secondaryButton}
              >
                <Text style={styles.secondaryButtonText}>
                  {cancelText}
                </Text>
              </TouchableOpacity>
            )}
          </View>

        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(7, 13, 31, 0.7)',
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderRadius: 32,
    padding: 32,
    alignItems: 'center',
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    elevation: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
      },
      web: {
        // @ts-ignore
        boxShadow: '0px 10px 20px rgba(0, 0, 0, 0.5)',
      }
    }),
    overflow: 'hidden',
    zIndex: 20,
  },
  ambientGlow: {
    position: 'absolute',
    top: 50,
    width: 60,
    height: 60,
    borderRadius: 30,
    opacity: 0.15,
    elevation: 20,
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 1,
        shadowRadius: 50,
      },
      web: {
        // @ts-ignore
        boxShadow: '0px 0px 50px rgba(0, 0, 0, 1)', // Color will be overridden by dynamic style
      }
    }),
    zIndex: 0,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    zIndex: 10,
  },
  contentContainer: {
    width: '100%',
    marginBottom: 32,
    alignItems: 'center',
    zIndex: 10,
  },
  titleText: {
    fontSize: 24,
    fontWeight: '800',
    color: '#ffffff',
    textAlign: 'center',
    letterSpacing: -0.5,
    marginBottom: 12,
  },
  descriptionText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#bbcabf',
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  actionContainer: {
    width: '100%',
    flexDirection: 'column',
    zIndex: 10,
  },
  primaryButton: {
    width: '100%',
    paddingVertical: 16,
    minHeight: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  secondaryButton: {
    width: '100%',
    paddingVertical: 16,
    minHeight: 56,
    marginTop: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    letterSpacing: 0.5,
  }
});
