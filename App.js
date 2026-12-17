import { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import LoginSkaerm from './LoginSkaerm';
import OpsaetningSkaerm from './OpsaetningSkaerm';
import SpilSkaerm from './SpilSkaerm';
import HistorikSkaerm from './HistorikSkaerm';
import ScoreboardSkaerm from './ScoreboardSkaerm';

const Stack = createNativeStackNavigator();

export default function App() {
  const [bruger, setBruger] = useState(null);
  const [klar, setKlar] = useState(false);

  useEffect(
    () =>
      onAuthStateChanged(auth, (b) => {
        setBruger(b);
        setKlar(true);
      }),
    [],
  );

  if (!klar) return null;

  if (!bruger) return <LoginSkaerm />;

  return (
    <NavigationContainer>
      <StatusBar style="dark" />

      <Stack.Navigator screenOptions={{ contentStyle: styles.skaerm }}>
        <Stack.Screen
          name="Opsaetning"
          component={OpsaetningSkaerm}
          options={{ title: 'Nyt parti' }}
        />

        <Stack.Screen
          name="Spil"
          component={SpilSkaerm}
          options={{ title: 'Parti' }}
        />

        <Stack.Screen
          name="Historik"
          component={HistorikSkaerm}
          options={{ title: 'Dine partier' }}
        />

        <Stack.Screen
          name="Scoreboard"
          component={ScoreboardSkaerm}
          options={{ title: 'Scoreboard' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  skaerm: {
    backgroundColor: '#fff',
    padding: 16,
  },
});
