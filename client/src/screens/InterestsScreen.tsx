import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import SpaceBackground from './SpaceBackground';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Interests'>;
  route: RouteProp<RootStackParamList, 'Interests'>;
};

const API_URL = 'http://endearing-abundance-production-590a.up.railway.app';

export default function InterestsScreen({ navigation, route }: Props) {
  const { token, userId } = route.params;
  const [interests, setInterests] = useState<any[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/interests`)
      .then(r => r.json())
      .then(data => setInterests(data))
      .catch(() => Alert.alert('Error', 'Could not load interests'));
  }, []);

  const toggleInterest = (id: number) => {
    if (selected.includes(id)) {
      setSelected(selected.filter(s => s !== id));
    } else {
      if (selected.length >= 10) {
        Alert.alert('Max 10', 'You can only select up to 10 interests');
        return;
      }
      setSelected([...selected, id]);
    }
  };

  const handleSave = async () => {
    if (selected.length < 5) {
      Alert.alert('Error', 'Please select at least 5 interests');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/interests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ interestIds: selected }),
      });
      const data = await response.json();
      if (!response.ok) {
        Alert.alert('Error', data.error);
        return;
      }
      navigation.replace('Home', { user: { token, userId} });
    } catch (err) {
      Alert.alert('Error', 'Could not save interests');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <SpaceBackground/>
      <Text style={styles.title}>Pick Your Interests</Text>
      <Text style={styles.subtitle}>{selected.length} selected (min 5, max 10)</Text>
      <FlatList
        data={interests}
        keyExtractor={item => item.interest_id.toString()}
        numColumns={2}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.pill, selected.includes(item.interest_id) && styles.pillSelected]}
            onPress={() => toggleInterest(item.interest_id)}
          >
            <Text style={[styles.pillText, selected.includes(item.interest_id) && styles.pillTextSelected]}>
              {item.interest_name}
            </Text>
          </TouchableOpacity>
        )}
        style={{ width: '100%' }}
      />
      <TouchableOpacity
        style={[styles.button, selected.length < 5 && styles.buttonDisabled]}
        onPress={handleSave}
        disabled={selected.length < 5 || loading}
      >
        <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Finish Setup'}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 5 },
  subtitle: { color: '#888', marginBottom: 15 },
  pill: { flex: 1, margin: 5, padding: 12, borderRadius: 20, backgroundColor: '#2a2a3e', alignItems: 'center' },
  pillSelected: { backgroundColor: '#4a90d9' },
  pillText: { color: '#888' },
  pillTextSelected: { color: '#fff', fontWeight: 'bold' },
  button: { width: '100%', backgroundColor: '#4a90d9', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  buttonDisabled: { backgroundColor: '#2a2a3e' },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
});