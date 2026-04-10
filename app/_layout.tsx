import "../global.css";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="SplashScreen" />
      <Stack.Screen name="OnboardingScreen" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="receipt" options={{ title: 'Digital Receipt', headerTransparent: true, headerTitleStyle: { color: '#4edea3' } }} />
      <Stack.Screen name="routes" options={{ title: 'Network Builder', headerTransparent: true, headerTitleStyle: { color: '#4edea3' } }} />
      <Stack.Screen name="invite" options={{ title: 'Invite Members', headerTransparent: true, headerTitleStyle: { color: '#4edea3' } }} />
      <Stack.Screen name="add-passenger" options={{ title: 'Add Passenger', headerTransparent: true, headerTitleStyle: { color: '#4edea3' } }} />
      <Stack.Screen name="edit-passenger" options={{ title: 'Edit Passenger', headerTransparent: true, headerTitleStyle: { color: '#4edea3' } }} />
      <Stack.Screen name="create-route" options={{ title: 'Create Route', headerTransparent: true, headerTitleStyle: { color: '#4edea3' } }} />
      <Stack.Screen name="edit-route" options={{ title: 'Edit Route', headerTransparent: true, headerTitleStyle: { color: '#4edea3' } }} />
      <Stack.Screen name="modal" />
    </Stack>
  );
}