import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import SplashScreen from './src/screens/SplashScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import LoginScreen from './src/screens/LoginScreen';
import SubjectsScreen from './src/screens/SubjectsScreen';
import InterestsScreen from './src/screens/InterestsScreen';
import HomeScreen from './src/screens/HomeScreen';
import SongAssociationScreen from './src/screens/games/SongAssociationScreen';
import TruthOrDareScreen from './src/screens/games/TruthOrDareScreen';
import TwoTruthsScreen from './src/screens/games/TwoTruthsScreen';
import LinkMazeScreen from './src/screens/games/LinkMazeScreen';
import WaitingScreen from './src/screens/WaitingScreen';
import MatchFoundScreen from './src/screens/MatchFoundScreen';
import OnboardingScreen from './src/screens/OnboardingScreen';
import { useFonts, SpaceMono_400Regular, SpaceMono_700Bold } from '@expo-google-fonts/space-mono';
import ProfileScreen from './src/screens/ProfileScreen';

export type RootStackParamList = {
  Splash: undefined;
  Register: { username: string };
  Login: undefined;
  Subjects: { token: string; userId: number };
  Interests: { token: string; userId: number };
  Home: { user: any };
  SongAssociation: { opponent: any; roomId: string; token: string;userId:number; user:any };
  TruthOrDare: { opponent: any; roomId: string; token: string };
  TwoTruths: { opponent: any; roomId: string; token: string };
  LinkMaze: { opponent: any; roomId: string; token: string };
  Waiting: { token: string; userId: number; user: any };
  MatchFound: { opponent: any; sharedInterests: number; game: string; roomId: string; token: string; userId: number; user: any };
  Onboarding: { token: string; userId: number };
  Profile: { user: any };
};

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  const [fontsLoaded] = useFonts({
    'SpaceMono-Regular':
      SpaceMono_400Regular,
    'SpaceMono-Bold':
      SpaceMono_700Bold,
  });
  if (!fontsLoaded) {
    return null;
  }
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Subjects" component={SubjectsScreen} />
        <Stack.Screen name="Interests" component={InterestsScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="SongAssociation" component={SongAssociationScreen} />
        <Stack.Screen name="TruthOrDare" component={TruthOrDareScreen} />
        <Stack.Screen name="TwoTruths" component={TwoTruthsScreen} />
        <Stack.Screen name="LinkMaze" component={LinkMazeScreen} />
        <Stack.Screen name="Waiting" component={WaitingScreen} />
        <Stack.Screen name="MatchFound" component={MatchFoundScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}