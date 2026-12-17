import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { auth, database } from './firebase';

const ANTAL = 10;

function tidTekst(ms) {
  const sekunder = Math.round((ms ?? 0) / 1000);
  const minutter = Math.floor(sekunder / 60);
  return minutter ? `${minutter} m ${sekunder % 60} s` : `${sekunder} s`;
}

function datoTekst(ms) {
  const d = new Date(ms ?? 0);
  return `${d.getDate()}/${d.getMonth() + 1}-${d.getFullYear()}`;
}

export default function HistorikSkaerm() {
  const [partier, setPartier] = useState([]);
  const [klar, setKlar] = useState(false);

  useEffect(() => {
    const bruger = auth.currentUser;
    if (!bruger) return;

    const samling = collection(database, 'users', bruger.uid, 'partier');

    const foresp = query(samling, orderBy('sluttet', 'desc'), limit(ANTAL));

    return onSnapshot(foresp, (snap) => {
      setPartier(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      setKlar(true);
    });
  }, []);

  if (!klar) return null;

  if (partier.length === 0) {
    return (
      <View style={styles.tom}>
        <Text>Du har ikke spillet nogen partier endnu.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={partier}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => (
        <View style={styles.raekke}>
          <View style={styles.venstre}>
            <Text style={styles.resultat}>{item.resultat}</Text>
            <Text style={styles.detalje}>
              som {item.farve} · {datoTekst(item.sluttet)}
            </Text>
          </View>

          <View style={styles.hoejre}>
            <Text style={styles.detalje}>{item.egneTraek} traek</Text>
            <Text style={styles.detalje}>{tidTekst(item.egenTidMs)}</Text>
          </View>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  tom: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  raekke: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  venstre: {
    flex: 1,
  },
  hoejre: {
    alignItems: 'flex-end',
  },
  resultat: {
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  detalje: {
    color: '#666',
    fontSize: 13,
  },
});
