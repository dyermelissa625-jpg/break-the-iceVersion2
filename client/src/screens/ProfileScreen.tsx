import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions, Platform, Modal, FlatList,
  TextInput, ActivityIndicator
} from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../App';
import { globalStyles, COLORS } from '../globalStyles';
import SpaceBackground from './SpaceBackground';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');
const API_URL = 'https://endearing-abundance-production-590a.up.railway.app';
const MOOD_STORAGE_KEY = 'bti_mood_log';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Profile'>;
  route: RouteProp<RootStackParamList, 'Profile'>;
};

// ─── Mood chart ──────────────────────────────────────────────────────────────
const MOOD_BANDS = [
  { label: 'DRAINED',     range: [0,  19], color: '#1a3a6e' },
  { label: 'LOW',         range: [20, 39], color: '#1a4a8a' },
  { label: 'CALM',        range: [40, 59], color: '#1a5ea8' },
  { label: 'ALIVE',       range: [60, 79], color: '#2a7ac8' },
  { label: 'OVERWHELMED', range: [80, 100], color: '#3a90e0' },
] as const;

function getMoodBand(value: number) {
  return MOOD_BANDS.find(b => value >= b.range[0] && value <= b.range[1]) ?? MOOD_BANDS[2];
}

async function getMoodLog(userId: number): Promise<{ date: string; value: number; label: string }[]> {
  try {
    const raw = await AsyncStorage.getItem(MOOD_STORAGE_KEY);
    if (!raw) return [];
    const log = JSON.parse(raw);
    return log[userId] ?? [];
  } catch { return []; }
}

async function saveMoodEntry(userId: number, value: number, label: string) {
  try {
    const today = new Date().toISOString().split('T')[0];
    const raw = await AsyncStorage.getItem(MOOD_STORAGE_KEY);
    const log: Record<string, any[]> = raw ? JSON.parse(raw) : {};
    const entry = { date: today, userId, value, label };
    if (!log[userId]) log[userId] = [];
    const idx = log[userId].findIndex((e: any) => e.date === today);
    if (idx >= 0) log[userId][idx] = entry;
    else log[userId].push(entry);
    await AsyncStorage.setItem(MOOD_STORAGE_KEY, JSON.stringify(log));
  } catch (_) {}
}

// ─── Mood slider ─────────────────────────────────────────────────────────────
function MoodSlider({ userId }: { userId: number }) {
  const [value, setValue] = useState(50);
  const [saved, setSaved] = useState(false);
  const band = getMoodBand(value);
  const fillAnim = useRef(new Animated.Value(50)).current;

  const handleChange = (v: number) => {
    setValue(v);
    setSaved(false);
    Animated.spring(fillAnim, { toValue: v, useNativeDriver: false, tension: 80 }).start();
  };

  const handleSave = async () => {
    await saveMoodEntry(userId, value, band.label);
    setSaved(true);
  };

  const fillWidth = fillAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={mood.container}>
      <View style={mood.header}>
        <Text style={mood.title}>MOOD CHECK</Text>
        <Text style={[mood.band, { color: band.color === '#1a3a6e' ? '#7dd3fc' : '#fff' }]}>
          {band.label}
        </Text>
      </View>

      {/* track */}
      <View style={mood.track}>
        <Animated.View style={[mood.fill, { width: fillWidth, backgroundColor: band.color }]} />
        {/* thumb */}
        <Animated.View style={[mood.thumb, {
          left: fillAnim.interpolate({ inputRange: [0, 100], outputRange: ['0%', '95%'] })
        }]} />
      </View>

      {/* labels */}
      <View style={mood.labels}>
        {['DRAINED', 'CALM', 'OVERWHELMED'].map(l => (
          <Text key={l} style={mood.labelText}>{l}</Text>
        ))}
      </View>

      {/* invisible touch area over track */}
      <View
        style={mood.touchArea}
        onTouchStart={e => {
          const x = e.nativeEvent.locationX;
          const pct = Math.max(0, Math.min(100, (x / (width - 80)) * 100));
          handleChange(Math.round(pct));
        }}
        onTouchMove={e => {
          const x = e.nativeEvent.locationX;
          const pct = Math.max(0, Math.min(100, (x / (width - 80)) * 100));
          handleChange(Math.round(pct));
        }}
      />

      <TouchableOpacity
        style={[globalStyles.button, { marginTop: 12 }]}
        onPress={handleSave}
      >
        <Text style={globalStyles.buttonText}>{saved ? 'SAVED' : 'LOG MOOD'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const mood = StyleSheet.create({
  container: { marginBottom: 28 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { color: COLORS.textMuted, fontSize: 11, letterSpacing: 2, fontFamily: 'SpaceMono-Regular' },
  band: { fontSize: 13, letterSpacing: 2, fontFamily: 'SpaceMono-Bold' },
  track: {
    height: 8, borderRadius: 4,
    backgroundColor: 'rgba(140,200,255,0.1)',
    overflow: 'hidden', position: 'relative',
  },
  fill: { position: 'absolute', top: 0, left: 0, bottom: 0, borderRadius: 4 },
  thumb: {
    position: 'absolute', top: -6, width: 20, height: 20,
    borderRadius: 10, backgroundColor: '#fff',
    borderWidth: 2, borderColor: COLORS.iceBlue,
    shadowColor: COLORS.iceBlue, shadowOpacity: 0.6, shadowRadius: 6,
  },
  labels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  labelText: { color: COLORS.textMuted, fontSize: 9, letterSpacing: 1.5, fontFamily: 'SpaceMono-Regular' },
  touchArea: { position: 'absolute', top: 32, left: 0, right: 0, height: 40 },
});

// ─── Mood history chart ───────────────────────────────────────────────────────
function MoodHistory({ userId }: { userId: number }) {
  const [log, setLog] = useState<{ date: string; value: number; label: string }[]>([]);

  useEffect(() => {
    getMoodLog(userId).then(setLog);
  }, []);

  if (log.length === 0) {
    return (
      <View style={hist.empty}>
        <Text style={hist.emptyText}>No mood history yet. Log your first mood above.</Text>
      </View>
    );
  }

  const last7 = log.slice(-7);
  const maxVal = 100;

  return (
    <View style={hist.container}>
      <Text style={hist.title}>MOOD HISTORY</Text>
      <View style={hist.chart}>
        {last7.map((entry, i) => {
          const band = getMoodBand(entry.value);
          const barH = (entry.value / maxVal) * 80;
          return (
            <View key={i} style={hist.barCol}>
              <View style={[hist.bar, { height: barH, backgroundColor: band.color }]} />
              <Text style={hist.barLabel}>{entry.date.slice(5)}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const hist = StyleSheet.create({
  container: { marginBottom: 28 },
  title: { color: COLORS.textMuted, fontSize: 11, letterSpacing: 2, fontFamily: 'SpaceMono-Regular', marginBottom: 12 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 6 },
  barCol: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 3, minHeight: 4 },
  barLabel: { color: COLORS.textMuted, fontSize: 8, marginTop: 4, fontFamily: 'SpaceMono-Regular' },
  empty: { paddingVertical: 20, alignItems: 'center' },
  emptyText: { color: COLORS.textMuted, fontSize: 12, fontFamily: 'SpaceMono-Regular', textAlign: 'center' },
});

// ─── Main profile screen ──────────────────────────────────────────────────────
export default function ProfileScreen({ navigation, route }: Props) {
  const { user } = route.params;

  const [subjects, setSubjects] = useState<{ subject_id: number; subject_name: string }[]>([]);
  const [interests, setInterests] = useState<{ interest_id: number; interest_name: string }[]>([]);
  const [allSubjects, setAllSubjects] = useState<{ subject_id: number; subject_name: string }[]>([]);
  const [allInterests, setAllInterests] = useState<{ interest_id: number; interest_name: string }[]>([]);

  const [editingSubjects, setEditingSubjects] = useState(false);
  const [editingInterests, setEditingInterests] = useState(false);
  const [selectedSubjects, setSelectedSubjects] = useState<number[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<number[]>([]);
  const [subjectSearch, setSubjectSearch] = useState('');
  const [saving, setSaving] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    loadProfile();
    fetchAllOptions();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: user.username, password: '' }),
      });
      // use cached user data
      setSubjects(user.subjects ?? []);
      setInterests(user.interests ?? []);
      setSelectedSubjects((user.subjects ?? []).map((s: any) => s.subject_id));
      setSelectedInterests((user.interests ?? []).map((i: any) => i.interest_id));
    } catch (_) {
      setSubjects(user.subjects ?? []);
      setInterests(user.interests ?? []);
      setSelectedSubjects((user.subjects ?? []).map((s: any) => s.subject_id));
      setSelectedInterests((user.interests ?? []).map((i: any) => i.interest_id));
    }
  };

  const fetchAllOptions = async () => {
    try {
      const [sRes, iRes] = await Promise.all([
        fetch(`${API_URL}/api/subjects`),
        fetch(`${API_URL}/api/interests`),
      ]);
      setAllSubjects(await sRes.json());
      setAllInterests(await iRes.json());
    } catch (_) {}
  };

  const saveSubjects = async () => {
    if (selectedSubjects.length !== 6) return;
    setSaving(true);
    try {
      await fetch(`${API_URL}/api/auth/subjects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ subjectIds: selectedSubjects }),
      });
      const updated = allSubjects.filter(s => selectedSubjects.includes(s.subject_id));
      setSubjects(updated);
      setEditingSubjects(false);
    } catch (_) {}
    setSaving(false);
  };

  const saveInterests = async () => {
    if (selectedInterests.length < 5 || selectedInterests.length > 10) return;
    setSaving(true);
    try {
      await fetch(`${API_URL}/api/auth/interests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${user.token}` },
        body: JSON.stringify({ interestIds: selectedInterests }),
      });
      const updated = allInterests.filter(i => selectedInterests.includes(i.interest_id));
      setInterests(updated);
      setEditingInterests(false);
    } catch (_) {}
    setSaving(false);
  };

  const filteredSubjects = allSubjects.filter(s =>
    s.subject_name.toLowerCase().includes(subjectSearch.toLowerCase())
  );

  const sectionHeader = (title: string, onEdit: () => void) => (
    <View style={s.sectionHeader}>
      <Text style={s.sectionTitle}>{title}</Text>
      <TouchableOpacity onPress={onEdit} style={s.editBtn}>
        <Text style={s.editBtnText}>EDIT</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={{ flex: 1 }}>
      <SpaceBackground />
      <Animated.ScrollView
        style={{ opacity: fadeAnim }}
        contentContainerStyle={s.scroll}
        showsVerticalScrollIndicator={false}
      >
        {/* header */}
        <View style={s.header}>
          <View style={s.avatarRing}>
            <View style={s.avatar}>
              <Text style={s.avatarText}>{user.username?.[0]?.toUpperCase() ?? 'U'}</Text>
            </View>
          </View>
          <Text style={s.username}>@{user.username}</Text>
          <Text style={s.age}>AGE {user.age}</Text>
        </View>

        <View style={s.dividerLine} />

        {/* mood section */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>HOW ARE YOU TODAY</Text>
          <MoodSlider userId={user.user_id} />
          <MoodHistory userId={user.user_id} />
        </View>

        <View style={s.dividerLine} />

        {/* subjects */}
        <View style={s.section}>
          {sectionHeader('IB SUBJECTS', () => setEditingSubjects(true))}
          <View style={s.pillRow}>
            {subjects.map(sub => (
              <View key={sub.subject_id} style={globalStyles.pill}>
                <Text style={globalStyles.pillText}>{sub.subject_name}</Text>
              </View>
            ))}
            {subjects.length === 0 && (
              <Text style={s.emptyText}>No subjects selected</Text>
            )}
          </View>
        </View>

        <View style={s.dividerLine} />

        {/* interests */}
        <View style={s.section}>
          {sectionHeader('INTERESTS', () => setEditingInterests(true))}
          <View style={s.pillRow}>
            {interests.map(int => (
              <View key={int.interest_id} style={globalStyles.pill}>
                <Text style={globalStyles.pillText}>{int.interest_name}</Text>
              </View>
            ))}
            {interests.length === 0 && (
              <Text style={s.emptyText}>No interests selected</Text>
            )}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </Animated.ScrollView>

      {/* edit subjects modal */}
      <Modal visible={editingSubjects} animationType="slide" transparent>
        <View style={modal.overlay}>
          <View style={modal.sheet}>
            <Text style={modal.title}>EDIT SUBJECTS</Text>
            <Text style={modal.subtitle}>{selectedSubjects.length}/6 selected</Text>
            <TextInput
              style={globalStyles.input}
              placeholder="Search subjects..."
              placeholderTextColor={COLORS.textMuted}
              value={subjectSearch}
              onChangeText={setSubjectSearch}
            />
            <FlatList
              data={filteredSubjects}
              keyExtractor={item => item.subject_id.toString()}
              style={{ maxHeight: 300 }}
              renderItem={({ item }) => {
                const selected = selectedSubjects.includes(item.subject_id);
                return (
                  <TouchableOpacity
                    style={[globalStyles.pill, selected && globalStyles.pillSelected, { marginVertical: 3 }]}
                    onPress={() => {
                      if (selected) {
                        setSelectedSubjects(selectedSubjects.filter(id => id !== item.subject_id));
                      } else if (selectedSubjects.length < 6) {
                        setSelectedSubjects([...selectedSubjects, item.subject_id]);
                      }
                    }}
                  >
                    <Text style={[globalStyles.pillText, selected && globalStyles.pillTextSelected]}>
                      {item.subject_name}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <TouchableOpacity
                style={[globalStyles.button, { flex: 1 }]}
                onPress={() => setEditingSubjects(false)}
              >
                <Text style={globalStyles.buttonText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[globalStyles.button, { flex: 1 }, selectedSubjects.length !== 6 && globalStyles.buttonDisabled]}
                onPress={saveSubjects}
                disabled={selectedSubjects.length !== 6 || saving}
              >
                {saving ? <ActivityIndicator color={COLORS.text} /> : <Text style={globalStyles.buttonText}>SAVE</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* edit interests modal */}
      <Modal visible={editingInterests} animationType="slide" transparent>
        <View style={modal.overlay}>
          <View style={modal.sheet}>
            <Text style={modal.title}>EDIT INTERESTS</Text>
            <Text style={modal.subtitle}>{selectedInterests.length} selected (5-10)</Text>
            <FlatList
              data={allInterests}
              keyExtractor={item => item.interest_id.toString()}
              numColumns={2}
              style={{ maxHeight: 350 }}
              renderItem={({ item }) => {
                const selected = selectedInterests.includes(item.interest_id);
                return (
                  <TouchableOpacity
                    style={[globalStyles.pill, selected && globalStyles.pillSelected, { flex: 1, margin: 4 }]}
                    onPress={() => {
                      if (selected) {
                        setSelectedInterests(selectedInterests.filter(id => id !== item.interest_id));
                      } else if (selectedInterests.length < 10) {
                        setSelectedInterests([...selectedInterests, item.interest_id]);
                      }
                    }}
                  >
                    <Text style={[globalStyles.pillText, selected && globalStyles.pillTextSelected, { textAlign: 'center' }]}>
                      {item.interest_name}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
              <TouchableOpacity
                style={[globalStyles.button, { flex: 1 }]}
                onPress={() => setEditingInterests(false)}
              >
                <Text style={globalStyles.buttonText}>CANCEL</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[globalStyles.button, { flex: 1 }, (selectedInterests.length < 5 || selectedInterests.length > 10) && globalStyles.buttonDisabled]}
                onPress={saveInterests}
                disabled={selectedInterests.length < 5 || selectedInterests.length > 10 || saving}
              >
                {saving ? <ActivityIndicator color={COLORS.text} /> : <Text style={globalStyles.buttonText}>SAVE</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  scroll: { paddingHorizontal: 24, paddingTop: 70 },
  header: { alignItems: 'center', paddingVertical: 32 },
  avatarRing: {
    width: 90, height: 90, borderRadius: 45,
    borderWidth: 1, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 16,
    shadowColor: COLORS.iceBlue, shadowOpacity: 0.3, shadowRadius: 12,
  },
  avatar: {
    width: 76, height: 76, borderRadius: 38,
    backgroundColor: COLORS.glass,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 28, color: COLORS.iceBlue, fontFamily: 'SpaceMono-Bold' },
  username: { fontSize: 18, color: COLORS.text, fontFamily: 'SpaceMono-Bold', letterSpacing: 1, marginBottom: 4 },
  age: { fontSize: 11, color: COLORS.textMuted, fontFamily: 'SpaceMono-Regular', letterSpacing: 3 },
  dividerLine: { height: 1, backgroundColor: COLORS.border, marginVertical: 4 },
  section: { paddingVertical: 24 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { fontSize: 11, color: COLORS.textMuted, fontFamily: 'SpaceMono-Regular', letterSpacing: 2 },
  editBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1, borderColor: COLORS.border, backgroundColor: COLORS.glass },
  editBtnText: { fontSize: 10, color: COLORS.iceBlue, fontFamily: 'SpaceMono-Regular', letterSpacing: 1.5 },
  pillRow: { flexDirection: 'row', flexWrap: 'wrap' },
  emptyText: { color: COLORS.textMuted, fontFamily: 'SpaceMono-Regular', fontSize: 13 },
});

const modal = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: COLORS.bgMid, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, paddingBottom: 48,
    borderWidth: 1, borderColor: COLORS.border,
  },
  title: { fontSize: 14, color: COLORS.text, fontFamily: 'SpaceMono-Bold', letterSpacing: 2, marginBottom: 4 },
  subtitle: { fontSize: 11, color: COLORS.textMuted, fontFamily: 'SpaceMono-Regular', letterSpacing: 1, marginBottom: 16 },
});