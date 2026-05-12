import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { getSocket } from '../utils/socket';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Waiting'>;
  route: RouteProp<RootStackParamList, 'Waiting'>;
};

const API_URL = 'http://endearing-abundance-production-590a.up.railway.app';

export default function WaitingScreen({ navigation, route }: Props) {
  const { token, userId, user } = route.params;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // pulse animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.2, duration: 800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // join queue on mount
  useEffect(() => {
    joinQueue();
  }, []);

  // listen for match found
  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    socket.on('match:found', ({ opponent, game, roomId, sharedInterests }) => {
      navigation.replace('MatchFound', {
        opponent,
        game,
        roomId,
        sharedInterests,
        token,
        userId,
        user,
      });
    });

    return () => {
      socket.off('match:found');
    };
  }, []);

  const joinQueue = async () => {
    try {
      const response = await fetch(`${API_URL}/api/match/queue`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });
      const data = await response.json();

      if (data.matched) {
        // match found via REST (shouldn't happen but handle it)
        // socket event will handle navigation
      }
    } catch (err) {
      console.error('Queue error:', err);
    }
  };

  const handleCancel = async () => {
    try {
      await fetch(`${API_URL}/api/match/queue`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
    } catch (err) {}
    navigation.replace('Home', { user });
  };

  return (
    <View style={styles.container}>
      <Animated.Text style={[styles.ice, { transform: [{ scale: pulseAnim }] }]}>
        🧊
      </Animated.Text>
      <Text style={styles.title}>Finding your match...</Text>
      <Text style={styles.subtitle}>Looking for someone with similar interests</Text>
      <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', padding: 20 },
  ice: { fontSize: 80, marginBottom: 30 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 10, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#888', textAlign: 'center', marginBottom: 40 },
  cancelButton: { paddingVertical: 12, paddingHorizontal: 30, borderRadius: 20, borderWidth: 1, borderColor: '#555' },
  cancelText: { color: '#555', fontSize: 14 },
});