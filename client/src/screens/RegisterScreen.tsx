import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { connectSocket } from '../utils/socket';
import SpaceBackground from './SpaceBackground';
import {globalStyles} from '../globalStyles';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Register'>;
  route: RouteProp<RootStackParamList, 'Register'>;
};

const API_URL = 'http://endearing-abundance-production-590a.up.railway.app';

export default function RegisterScreen({ navigation }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [age, setAge] = useState('');
  const [loading, setLoading] = useState(false);

  const generateUsername = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/generate-username`);
      const data = await response.json();
      setUsername(data.username);
    } catch (err) {
      Alert.alert('Error', 'Could not generate username');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!username || !password || !confirmPassword || !age) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, age: parseInt(age) }),
      });
      const data = await response.json();
      if (!response.ok) {
        Alert.alert('Error', data.error);
        return;
      }
      connectSocket(data.token);
      navigation.replace('Onboarding', { token: data.token, userId: data.user.user_id });
    } catch (err) {
      Alert.alert('Error', 'Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <SpaceBackground/>
      <Text style={globalStyles.title}>Create Account</Text>

      <TouchableOpacity style={globalStyles.button} onPress={generateUsername} disabled={loading}>
        <Text style={[globalStyles.buttonText, {marginBottom: 20}]}>{loading ? 'Generating...' : 'Generate Username'}</Text>
      </TouchableOpacity>

      {username ? (
        <View style={globalStyles.input}>
          <Text style={globalStyles.subtitle}>{username}</Text>
        </View>
      ) : null}

      <TextInput
        style={globalStyles.input}
        placeholder="Age"
        placeholderTextColor="#888"
        value={age}
        onChangeText={setAge}
        keyboardType="numeric"
      />
      <TextInput
        style={globalStyles.input}
        placeholder="Password"
        placeholderTextColor="#888"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />
      <TextInput
        style={globalStyles.input}
        placeholder="Confirm Password"
        placeholderTextColor="#888"
        value={confirmPassword}
        onChangeText={setConfirmPassword}
        secureTextEntry
      />
      <TouchableOpacity style={globalStyles.button} onPress={handleRegister} disabled={loading || !username}>
        <Text style={globalStyles.buttonText}>{loading ? 'Registering...' : 'Continue'}</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={globalStyles.link}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 30 },
  generateButton: { width: '100%', backgroundColor: '#2a2a3e', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 15 },
  usernameBox: { backgroundColor: '#2a2a3e', padding: 12, borderRadius: 10, marginBottom: 15, width: '100%', alignItems: 'center' },
  usernameText: { color: '#4a90d9', fontSize: 16, fontWeight: 'bold' },
  input: { width: '100%', backgroundColor: '#2a2a3e', color: '#fff', padding: 15, borderRadius: 10, marginBottom: 15 },
  button: { width: '100%', backgroundColor: '#4a90d9', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 15 },
  buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  link: { color: '#4a90d9', marginTop: 10 },
});