import { useState } from 'react';
import { Button, Pressable, StyleSheet, Text, View } from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from './firebase';

export default function OpsaetningSkaerm({ navigation }) {
  const [tilstand, setTilstand] = useState('lokal');
  const [farve, setFarve] = useState('w');

  return (
    <View style={styles.side}>
      <Text style={styles.overskrift}>Modstander</Text>

      <Valg
        titel="To spillere lokalt"
        valgt={tilstand === 'lokal'}
        onPress={() => setTilstand('lokal')}
      />
      <Valg
        titel="Mod computeren"
        valgt={tilstand === 'computer'}
        onPress={() => setTilstand('computer')}
      />

      {tilstand === 'computer' && (
        <>
          <Text style={styles.overskrift}>Din farve</Text>

          <Valg
            titel="Hvid"
            valgt={farve === 'w'}
            onPress={() => setFarve('w')}
          />
          <Valg
            titel="Sort"
            valgt={farve === 'b'}
            onPress={() => setFarve('b')}
          />
        </>
      )}

      <View style={styles.start}>
        <Button
          title="Start parti"
          onPress={() => navigation.navigate('Spil', { tilstand, farve })}
        />
      </View>

      <View style={styles.menu}>
        <View style={styles.menuKnap}>
          <Button
            title="Dine partier"
            onPress={() => navigation.navigate('Historik')}
          />
        </View>

        <View style={styles.menuKnap}>
          <Button
            title="Scoreboard"
            onPress={() => navigation.navigate('Scoreboard')}
          />
        </View>

        <Text style={styles.bruger}>{auth.currentUser?.email}</Text>

        <View style={styles.menuKnap}>
          <Button title="Log ud" color="#b00020" onPress={() => signOut(auth)} />
        </View>
      </View>
    </View>
  );
}

function Valg({ titel, valgt, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.valg, valgt && styles.valgtValg]}
    >
      <Text style={valgt && styles.valgtTekst}>{titel}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  side: {
    flex: 1,
  },
  overskrift: {
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  valg: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    marginBottom: 8,
  },
  valgtValg: {
    borderColor: '#333',
    backgroundColor: '#eee',
  },
  valgtTekst: {
    fontWeight: 'bold',
  },
  start: {
    marginTop: 24,
  },
  menu: {
    marginTop: 'auto',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 16,
  },
  menuKnap: {
    marginBottom: 8,
  },
  bruger: {
    color: '#666',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 4,
  },
});
