import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Home'>;
  route: RouteProp<RootStackParamList, 'Home'>;
};

export default function HomeScreen({ route }: Props) {
  const { user } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Break the Ice 🧊</Text>
      <Text style={styles.username}>@{user.username}</Text>
      <Text style={styles.subtitle}>Ready to meet someone new?</Text>
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Match Me ❄️</Text>
      </TouchableOpacity>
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
});