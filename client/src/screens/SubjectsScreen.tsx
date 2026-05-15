import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, TextInput, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import SpaceBackground from './SpaceBackground';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Subjects'>;
  route: RouteProp<RootStackParamList, 'Subjects'>;
};

const API_URL = 'http://endearing-abundance-production-590a.up.railway.app';

export default function SubjectsScreen({ navigation, route }: Props) {
  const { token, userId } = route.params;
  const [subjects, setSubjects] = useState<any[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/subjects`)
      .then(r => r.json())
      .then(data => setSubjects(data))
      .catch(() => Alert.alert('Error', 'Could not load subjects'));
  }, []);

  const toggleSubject = (id: number) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(s => s !== id));
    } else {
      if (selected.length >= 6) {
        Alert.alert('Max 6', 'You can only select 6 subjects');
        return;
      }
      setSelected([...selected, id]);
    }
  };

  const handleSave = async () => {
    if (selected.length !== 6) {
      Alert.alert('Error', 'Please select exactly 6 subjects');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/subjects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ subjectIds: selected }),
      });
      const data = await response.json();
      if (!response.ok) {
        Alert.alert('Error', data.error);
        return;
      }
      navigation.replace('Interests', { token, userId });
    } catch (err) {
      Alert.alert('Error', 'Could not save subjects');
    } finally {
      setLoading(false);
    }
  };

  const filtered = subjects.filter(s =>
    s.subject_name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pick Your 6 Subjects</Text>
      <Text style={styles.subtitle}>{selected.length}/6 selected</Text>
      <TextInput
        style={styles.search}
        placeholder="Search subjects..."
        placeholderTextColor="#888"
        value={search}
        onChangeText={setSearch}
      />
      <FlatList
        data={filtered}
        keyExtractor={item => item.subject_id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.pill, selected.includes(item.subject_id) && styles.pillSelected]}
            onPress={() => toggleSubject(item.subject_id)}
          >
            <Text style={[styles.pillText, selected.includes(item.subject_id) && styles.pillTextSelected]}>
              {item.subject_name}
            </Text>
          </TouchableOpacity>
        )}
        style={{ width: '100%' }}
      />
      <TouchableOpacity
        style={[styles.button, selected.length !== 6 && styles.buttonDisabled]}
        onPress={handleSave}
        disabled={selected.length !== 6 || loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Continue'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
  subtitle: { color: '#888', marginBottom: 15 },
  search: { width: '100%', backgroundColor: '#2a2a3e', color: '#fff', padding: 12, borderRadius: 10, marginBottom: 15 },
  pill: { padding: 12, borderRadius: 20, backgroundColor: '#2a2a3e', marginBottom: 8 },
  pillSelected: { backgroundColor: '#4a90d9' },
  pillText: { color: '#888' },
  pillTextSelected: { color: '#fff', fontWeight: 'bold' },
  button: { width: '100%', backgroundColor: '#4a90d9', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonDisabled: { backgroundColor: '#2a2a3e' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});