import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import SpaceBackground from './SpaceBackground';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'MatchFound'>;
  route: RouteProp<RootStackParamList, 'MatchFound'>;
};

export default function MatchFoundScreen({ navigation, route }: Props) {
  const { opponent, sharedInterests, game, roomId, token, userId, user } = route.params;

  const [countdown, setCountdown] = useState(3);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // countdown timer
  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // navigate AFTER render when countdown hits 0
  useEffect(() => {
    if (countdown === 0) {
      navigateToGame();
    }
  }, [countdown]);

  const navigateToGame = () => {
    const gameRoutes: Record<string, keyof RootStackParamList> = {
      'Song Association': 'SongAssociation',
      'Truth or Dare': 'TruthOrDare',
      '2 Truths 1 lie': 'TwoTruths',
      'Link Maze': 'LinkMaze',
    };

    const screen = gameRoutes[game];

    navigation.replace(screen as any, {
      opponent,
      roomId,
      token,
      userId,
      user,
    });
  };

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.card,
          {
            transform: [{ scale: scaleAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        <Text style={styles.matchedText}>Match Found! 🧊</Text>

        <View style={styles.divider} />

        <Text style={styles.label}>You're playing with</Text>
        <Text style={styles.username}>@{opponent.username}</Text>

        <View style={styles.interestsBadge}>
          <Text style={styles.interestsText}>
            ❄️ {sharedInterests} shared interest
            {sharedInterests !== 1 ? 's' : ''}
          </Text>
        </View>

        <View style={styles.divider} />

        <Text style={styles.gameLabel}>You're playing</Text>
        <Text style={styles.gameName}>{game}</Text>

        <View style={styles.divider} />

        <Text style={styles.countdown}>
          Starting in {countdown}...
        </Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#2a2a3e',
    borderRadius: 20,
    padding: 30,
    width: '100%',
    alignItems: 'center',
  },
  matchedText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: '#3a3a4e',
    marginVertical: 15,
  },
  label: {
    color: '#888',
    fontSize: 14,
    marginBottom: 6,
  },
  username: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4a90d9',
    marginBottom: 12,
  },
  interestsBadge: {
    backgroundColor: '#1a1a2e',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  interestsText: {
    color: '#4a90d9',
    fontWeight: 'bold',
  },
  gameLabel: {
    color: '#888',
    fontSize: 14,
    marginBottom: 6,
  },
  gameName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
  },
  countdown: {
    color: '#888',
    fontSize: 16,
    marginTop: 10,
  },
});