import { useRef, useState } from 'react';
import {
  Button,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from './firebase';

function besked(kode) {
  if (kode === 'auth/invalid-email') return 'E-mailen ser ikke rigtig ud.';
  if (kode === 'auth/invalid-credential') return 'Forkert e-mail eller adgangskode.';
  if (kode === 'auth/email-already-in-use') return 'Der findes allerede en konto med den e-mail.';
  if (kode === 'auth/weak-password') return 'Adgangskoden skal være mindst 6 tegn.';
  if (kode === 'auth/network-request-failed') return 'Ingen forbindelse til Firebase.';

  if (kode === 'auth/api-key-not-valid' || kode === 'auth/invalid-api-key')
    return 'Firebase-konfigurationen i firebase.js er forkert.';
  if (kode === 'auth/operation-not-allowed' || kode === 'auth/configuration-not-found')
    return 'E-mail/adgangskode er ikke slået til i Firebase-konsollen.';

  return `Der skete en fejl (${kode}).`;
}

export default function LoginSkaerm() {
  const [email, setEmail] = useState('');
  const [kode, setKode] = useState('');
  const [fejl, setFejl] = useState('');
  const [arbejder, setArbejder] = useState(false);

  const kodeFelt = useRef(null);

  async function koer(handling) {
    setFejl('');
    setArbejder(true);

    try {
      await handling(auth, email.trim(), kode);
    } catch (f) {
      setFejl(besked(f.code));
    } finally {
      setArbejder(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.side}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.indhold}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.overskrift}>Skakapp</Text>

        <TextInput
          style={styles.felt}
          placeholder="E-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          returnKeyType="next"
          onSubmitEditing={() => kodeFelt.current?.focus()}
        />

        <TextInput
          ref={kodeFelt}
          style={styles.felt}
          placeholder="Adgangskode"
          value={kode}
          onChangeText={setKode}
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={() => koer(signInWithEmailAndPassword)}
        />

        {fejl ? <Text style={styles.fejl}>{fejl}</Text> : null}

        <View style={styles.knap}>
          <Button
            title="Log ind"
            disabled={arbejder}
            onPress={() => koer(signInWithEmailAndPassword)}
          />
        </View>

        <View style={styles.knap}>
          <Button
            title="Opret konto"
            disabled={arbejder}
            onPress={() => koer(createUserWithEmailAndPassword)}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  side: {
    flex: 1,
    backgroundColor: '#fff',
  },
  indhold: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  overskrift: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 32,
  },
  felt: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 12,
    marginBottom: 12,
  },
  fejl: {
    color: '#b00020',
    marginBottom: 12,
  },
  knap: {
    marginTop: 8,
  },
});
