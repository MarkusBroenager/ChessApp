import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { auth, database } from './firebase';

const ANTAL = 20;

export default function ScoreboardSkaerm() {
  const [spillere, setSpillere] = useState([]);
  const [klar, setKlar] = useState(false);

  useEffect(() => {
    const samling = collection(database, 'scoreboard');

    const foresp = query(samling, orderBy('faerreste', 'asc'), limit(ANTAL));

    return onSnapshot(foresp, (snap) => {
      setSpillere(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setKlar(true);
    });
  }, []);

  if (!klar) return null;

  if (spillere.length === 0) {
    return (
      <View style={styles.tom}>
        <Text>Ingen har slået computeren endnu.</Text>
      </View>
    );
  }

  const migSelv = auth.currentUser?.uid;

  return (
    <FlatList
      data={spillere}
      keyExtractor={(s) => s.id}
      ListHeaderComponent={
        <Text style={styles.forklaring}>
          Færrest træk brugt på at slå computeren.
        </Text>
      }
      renderItem={({ item, index }) => {
        const erMig = item.id === migSelv;

        return (
          <View style={[styles.raekke, erMig && styles.minRaekke]}>
            <Text style={styles.plads}>{index + 1}.</Text>

            <Text style={[styles.navn, erMig && styles.fed]}>
              {item.navn ?? 'Ukendt'}
              {erMig ? ' (dig)' : ''}
            </Text>

            <Text style={[styles.traek, erMig && styles.fed]}>
              {item.faerreste}
            </Text>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  tom: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  forklaring: {
    color: '#666',
    fontSize: 13,
    marginBottom: 12,
  },
  raekke: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  minRaekke: {
    backgroundColor: '#f7ec74',
  },
  plads: {
    width: 32,
    color: '#666',
  },
  navn: {
    flex: 1,
  },
  traek: {
    width: 48,
    textAlign: 'right',
  },
  fed: {
    fontWeight: 'bold',
  },
});
