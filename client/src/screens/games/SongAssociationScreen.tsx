import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../../App';

type Props = {
  route: RouteProp<RootStackParamList, 'SongAssociation'>;
};

export default function SongAssociationScreen({ route }: Props) {
  const { opponent, roomId } = route.params;
  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎵 Song Association</Text>
      <Text style={styles.opponent}>Playing with @{opponent.username}</Text>
      <Text style={styles.room}>Room: {roomId}</Text>
      <Text style={styles.coming}>Coming next session!</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 10 },
  opponent: { fontSize: 16, color: '#4a90d9', marginBottom: 10 },
  room: { fontSize: 12, color: '#888', marginBottom: 20 },
  coming: { fontSize: 16, color: '#888' },
});