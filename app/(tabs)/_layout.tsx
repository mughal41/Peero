import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { View } from 'react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: 'rgba(12, 19, 36, 0.9)',
          position: 'absolute',
          borderTopWidth: 0,
          elevation: 0,
          height: 90,
          paddingBottom: 30,
          paddingTop: 10,
        },
        tabBarActiveTintColor: '#4edea3',
        tabBarInactiveTintColor: '#abb9d1',
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          textTransform: 'uppercase',
          letterSpacing: 1,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Daily Log',
          tabBarIcon: ({ color, focused }) => (
            <View 
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
              className={focused ? "bg-emerald-500/10 rounded-2xl" : ""}
            >
              <MaterialIcons name="event-note" size={24} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color, focused }) => (
            <View 
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
              className={focused ? "bg-emerald-500/10 rounded-2xl" : ""}
            >
              <MaterialIcons name="history" size={24} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: 'Insights',
          tabBarIcon: ({ color, focused }) => (
            <View 
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
              className={focused ? "bg-emerald-500/10 rounded-2xl" : ""}
            >
              <MaterialIcons name="bar-chart" size={24} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="members"
        options={{
          title: 'Members',
          tabBarIcon: ({ color, focused }) => (
            <View 
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
              className={focused ? "bg-emerald-500/10 rounded-2xl" : ""}
            >
              <MaterialIcons name="group" size={24} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, focused }) => (
            <View 
              style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
              className={focused ? "bg-emerald-500/10 rounded-2xl" : ""}
            >
              <MaterialIcons name="settings" size={24} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  );
}