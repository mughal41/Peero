import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = 'users_data';
const ROUTES_KEY = 'routes_data';
const ATTENDANCE_KEY = 'dash_attendance';
const HISTORY_KEY = 'dash_history';

export const getUsers = async () => {
  const data = await AsyncStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveUsers = async (users: any[]) => {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
};

export const getRoutes = async () => {
  const data = await AsyncStorage.getItem(ROUTES_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveRoutes = async (routes: any[]) => {
  await AsyncStorage.setItem(ROUTES_KEY, JSON.stringify(routes));
};

export const getAttendance = async () => {
  const data = await AsyncStorage.getItem(ATTENDANCE_KEY);
  return data ? JSON.parse(data) : {};
};

export const saveAttendance = async (attendance: any) => {
  await AsyncStorage.setItem(ATTENDANCE_KEY, JSON.stringify(attendance));
};

export const getHistory = async () => {
  const data = await AsyncStorage.getItem(HISTORY_KEY);
  return data ? JSON.parse(data) : [];
};

export const saveHistory = async (history: any[]) => {
  await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
};