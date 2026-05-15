import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Platform } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { getSocket } from '../utils/socket';
import { Home, User, Settings } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SpaceBackground from './SpaceBackground';
import { globalStyles } from '../globalStyles';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Home'>;
  route: RouteProp<RootStackParamList, 'Home'>;
};

const API_URL = 'http://endearing-abundance-production-590a.up.railway.app';
const MOOD_BANDS = [
  { label: 'DRAINED',     range: [0,  19], color: '#1a3a6e' },
  { label: 'LOW',         range: [20, 39], color: '#1a4a8a' },
  { label: 'CALM',        range: [40, 59], color: '#1a5ea8' },
  { label: 'ALIVE',       range: [60, 79], color: '#2a7ac8' },
  { label: 'OVERWHELMED', range: [80, 100], color: '#3a90e0' },
] as const;
 
function getMoodBand(value: number) {
  return MOOD_BANDS.find(b => value >= b.range[0] && value <= b.range[1])
    ?? MOOD_BANDS[2];
}
 
// ─── Mood storage (for profile analytics) ────────────────────────────────────
const MOOD_STORAGE_KEY = 'bti_mood_log';
 
async function saveMoodEntry(userId: number, value: number, label: string) {
  try {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const raw   = await AsyncStorage.getItem(MOOD_STORAGE_KEY);
    const log: Record<string, { date: string; userId: number; value: number; label: string }[]>
      = raw ? JSON.parse(raw) : {};
 
    const entry = { date: today, userId, value, label };
    if (!log[userId]) log[userId] = [];
 
    // One entry per day — replace if already logged today
    const idx = log[userId].findIndex(e => e.date === today);
    if (idx >= 0) log[userId][idx] = entry;
    else log[userId].push(entry);
 
    await AsyncStorage.setItem(MOOD_STORAGE_KEY, JSON.stringify(log));
  } catch (_) { /* silent */ }
}
 
// Export for ProfileScreen to import
export async function getMoodLog(
  userId: number,
): Promise<{ date: string; value: number; label: string }[]> {
  try {
    const raw = await AsyncStorage.getItem(MOOD_STORAGE_KEY);
    if (!raw) return [];
    const log = JSON.parse(raw);
    return log[userId] ?? [];
  } catch {
    return [];
  }
}


 
const NAV_H = Platform.OS === 'ios' ? 80 : 60;
 
function BottomNav({ navigation, user }: { navigation: any; user: any }) {
  const tabs = [
    { Icon: Home, label: 'HOME' },
    { Icon: User, label: 'PROFILE' },
    { Icon: Settings, label: 'SETTINGS' },
  ] as const;

  const [active, setActive] = useState(0);

  const handlePress = (i: number) => {
    setActive(i);
    if (i === 1) navigation.navigate('Profile', { user });
  };

  return (
    <View style={nav.bar}>
      <View style={nav.inner}>
        {tabs.map(({ Icon, label }, i) => {
          const on = i === active;
          return (
            <TouchableOpacity
              key={label}
              style={nav.tab}
              activeOpacity={0.7}
              onPress={() => handlePress(i)}
            >
              <Icon size={20} color={on ? '#90c8f0' : 'rgba(140,200,255,0.3)'} strokeWidth={on ? 2 : 1.5} />
              <Text style={[nav.label, on && nav.labelOn]}>{label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
 
const nav = StyleSheet.create({
  bar:   { position: 'absolute', bottom: 0, left: 0, right: 0, height: NAV_H, paddingHorizontal: 16, paddingBottom: Platform.OS === 'ios' ? 20 : 4 },
  inner: { flex: 1, flexDirection: 'row', backgroundColor: 'rgba(8,24,52,0.82)', borderRadius: 18, borderWidth: 0.5, borderColor: 'rgba(140,200,255,0.1)', overflow: 'hidden' },
  tab:   { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  label: { fontSize: 8, letterSpacing: 1.5, color: 'rgba(140,200,255,0.3)' },
  labelOn: { color: '#90c8f0' },
});
export default function HomeScreen({ navigation, route }: Props) {
  const { user } = route.params;
  const [loading, setLoading] = useState(false);


  const handleMatch = () => {
    navigation.navigate('Waiting', {
    token: user.token,
    userId: user.user_id,
    user,
  });
};

  return (
    <View style={globalStyles.container}>
      <SpaceBackground/>
      <Text style={globalStyles.title}>Break the Ice</Text>
      <Text style={globalStyles.subtitle}>Ready to meet someone new?</Text>
      {loading ? (
        <View style={styles.searching}>
          <ActivityIndicator size="large" color="#4a90d9" />
          <Text style={styles.searchingText}>Finding your match...</Text>
        </View>
      ) : (
        <TouchableOpacity style={globalStyles.button} onPress={handleMatch}>
          <Text style={globalStyles.buttonText}>Match Me</Text>
        </TouchableOpacity>
      )}
      <BottomNav navigation={navigation} user={user} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  username: { fontSize: 16, color: '#4a90d9', marginBottom: 30 },
  subtitle: { fontSize: 18, color: '#888', marginBottom: 40 },
  button: { backgroundColor: '#4a90d9', padding: 20, borderRadius: 30, width: '80%', alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 20 },
  searching: { alignItems: 'center' },
  searchingText: { color: '#4a90d9', marginTop: 15, fontSize: 16 },
});