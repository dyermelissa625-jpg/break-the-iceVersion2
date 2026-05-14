import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';

import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { getSocket } from '../utils/socket';
import SpaceBackground from './SpaceBackground';
import {globalStyles} from '../globalStyles';
type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Waiting'>;
  route: RouteProp<RootStackParamList, 'Waiting'>;
};

const API_URL = 'http://endearing-abundance-production-590a.up.railway.app';

export default function WaitingScreen({ navigation, route }: Props) {
  const { token, userId, user } = route.params;

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // pulse animation
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.05,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // rotating loader animation
  useEffect(() => {
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1800,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

 //authenticate token and then join queue
  useEffect(() => {
    const socket = getSocket();

    if (!socket) return;

    socket.emit('authenticate', token);

    socket.once('authenticated', async ({ success }) => {
      if (success) {
        await joinQueue();
      } else {
        console.error('Socket authentication failed');
      }
    });

    return () => {
      socket.off('authenticated');
    };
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
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.matched) {
        // socket event handles navigation
        navigation.replace('MatchFound', {
        opponent: data.opponent,
        game: data.game,
        roomId: data.roomId,
        sharedInterests: data.sharedInterests,
        token,
        userId,
        user,});
      }
    } catch (err) {
      console.error('Queue error:', err);
    }
  };

  const handleCancel = async () => {
    try {
      await fetch(`${API_URL}/api/match/queue`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {}

    navigation.replace('Home', { user });
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <SpaceBackground />

      {/* LOADING CIRCLE */}
      <Animated.View
        style={[
          styles.loaderWrapper,
          {
            transform: [{ rotate: spin }, { scale: pulseAnim }],
          },
        ]}
      >
        <View style={styles.loaderCircle} />
      </Animated.View>

      <Text style={globalStyles.title2}>Finding your match...</Text>

      <Text style={globalStyles.subtitle}>
        Looking for someone with similar interests
      </Text>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={handleCancel}
      >
        <Text style={globalStyles.buttonText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0f1020',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },

  loaderWrapper: {
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loaderCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,

    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.1)',

    borderTopColor: '#7c4dff',
    borderRightColor: '#00d4ff',

    shadowColor: '#7c4dff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 15,

    elevation: 10,
  },

  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 16,
    color: '#9aa0b4',
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },

  cancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#555',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },

  cancelText: {
    color: '#ccc',
    fontSize: 14,
    fontWeight: '600',
  },
});