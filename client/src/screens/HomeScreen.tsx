import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { getSocket } from '../utils/socket';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Home'>;
  route: RouteProp<RootStackParamList, 'Home'>;
};

const API_URL = 'http://endearing-abundance-production-590a.up.railway.app';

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
    <View style={styles.container}>
      <Text style={styles.title}>Break the Ice</Text>
      <Text style={styles.username}>@{user.username}</Text>
      <Text style={styles.subtitle}>Ready to meet someone new?</Text>
      {loading ? (
        <View style={styles.searching}>
          <ActivityIndicator size="large" color="#4a90d9" />
          <Text style={styles.searchingText}>Finding your match...</Text>
        </View>
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleMatch}>
          <Text style={styles.buttonText}>Match Me</Text>
        </TouchableOpacity>
      )}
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