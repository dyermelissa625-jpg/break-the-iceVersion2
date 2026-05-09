import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import {getSocket} from '../utils/socket';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Home'>;
  route: RouteProp<RootStackParamList, 'Home'>;
};

const API_URL = 'http://172.18.173.126:5002';

export default function HomeScreen({ navigation, route }: Props) {
  const { user } = route.params;
  const [loading, setLoading] = useState(false);
  useEffect(() => {
  const socket = getSocket()

  if (!socket) return

  socket.on('match:found', ({ opponent, game, roomId }) => {
    const gameRoutes: Record<string, keyof RootStackParamList> = {
      'Song Association': 'SongAssociation',
      'Truth or Dare': 'TruthOrDare',
      '2 Truths 1 lie': 'TwoTruths',
      'Link Maze': 'LinkMaze',
    };
    const screen = gameRoutes[game];
    navigation.navigate(screen as any, { opponent, roomId, token: user.token });
  });
  
  return () => {
    socket.off('match:found')
  }
}, [navigation, user.token])

  const handleMatch = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/match/queue`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user.token}`,
        },
      });
      const data = await response.json();

      if (!response.ok) {
        Alert.alert('Error', data.error);
        return;
      }

      if (!data.matched) {
        Alert.alert('No match yet', data.message);
        return;
      }

      navigation.navigate('Game', {
        opponent: data.opponent,
        game: data.game,
        sharedInterests: data.sharedInterests,
        token: user.token,
      });

    } catch (err) {
      Alert.alert('Error', 'Could not connect to server');
    } finally {
      setLoading(false);
    }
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