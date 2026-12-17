import { useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { Button, StyleSheet, Text, View } from 'react-native';
import { addDoc, collection, doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, database } from './firebase';
import Braet from './Braet';

const VAERDI = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

function vaelgComputerTraek(spil) {
  let bedste = [];
  let bedsteScore = -1;

  for (const traek of spil.moves({ verbose: true })) {
    const score = traek.captured ? VAERDI[traek.captured] : 0;

    if (score > bedsteScore) {
      bedsteScore = score;
      bedste = [traek];
    } else if (score === bedsteScore) {
      bedste.push(traek);
    }
  }

  return bedste[Math.floor(Math.random() * bedste.length)];
}

function tidTekst(ms) {
  const sekunder = Math.round(ms / 1000);
  const minutter = Math.floor(sekunder / 60);
  return minutter ? `${minutter} m ${sekunder % 60} s` : `${sekunder} s`;
}

export default function SpilSkaerm({ route }) {
  const { tilstand, farve } = route.params;

  const moderComputer = tilstand === 'computer';

  const spil = useRef(new Chess()).current;

  const [stilling, setStilling] = useState(spil.fen());
  const [valgt, setValgt] = useState(null);
  const [lovlige, setLovlige] = useState([]);
  const [gemStatus, setGemStatus] = useState('');

  const egneTraek = useRef(0);
  const egenTid = useRef(0);
  const turStartet = useRef(null);
  const gemt = useRef(false);

  function vaelgFelt(felt) {
    if (spil.isGameOver()) return;

    if (moderComputer && spil.turn() !== farve) return;

    if (!valgt) {
      const muligheder = spil.moves({ square: felt, verbose: true });
      if (muligheder.length === 0) return;

      setValgt(felt);
      setLovlige(muligheder.map((traek) => traek.to));
      return;
    }

    if (lovlige.includes(felt)) {
      spil.move({ from: valgt, to: felt, promotion: 'q' });

      if (moderComputer) {
        egneTraek.current += 1;

        if (turStartet.current) {
          egenTid.current += Date.now() - turStartet.current;
          turStartet.current = null;
        }
      }

      setStilling(spil.fen());
    }

    setValgt(null);
    setLovlige([]);
  }

  useEffect(() => {
    if (!moderComputer) return;

    if (spil.isGameOver() || spil.turn() !== farve) {
      turStartet.current = null;
      return;
    }

    turStartet.current = Date.now();
  }, [stilling, moderComputer, farve, spil]);

  useEffect(() => {
    if (!moderComputer) return;
    if (spil.isGameOver()) return;
    if (spil.turn() === farve) return;

    const id = setTimeout(() => {
      spil.move(vaelgComputerTraek(spil));
      setStilling(spil.fen());
    }, 400);

    return () => clearTimeout(id);
  }, [stilling, moderComputer, farve, spil]);

  useEffect(() => {
    if (!moderComputer) return;
    if (!spil.isGameOver() || gemt.current) return;

    gemt.current = true;
    gemParti();
  }, [stilling]);

  async function gemParti() {
    const bruger = auth.currentUser;

    if (!bruger) {
      console.warn('gemParti: ingen bruger logget ind');
      setGemStatus('Ikke logget ind -- partiet blev ikke gemt.');
      return;
    }

    setGemStatus('gemmer');

    const vandt = spil.isCheckmate() && spil.turn() !== farve;
    const resultat = spil.isCheckmate()
      ? vandt
        ? 'sejr'
        : 'nederlag'
      : 'remis';

    try {
      await addDoc(collection(database, 'users', bruger.uid, 'partier'), {
        farve: farve === 'w' ? 'hvid' : 'sort',
        resultat,
        egneTraek: egneTraek.current,
        modstanderTraek: spil.history().length - egneTraek.current,
        egenTidMs: egenTid.current,
        sluttet: Date.now(),
      });

      setGemStatus('gemt');

      if (!vandt) return;

      const plads = doc(database, 'scoreboard', bruger.uid);
      const nu = await getDoc(plads);

      if (!nu.exists() || egneTraek.current < nu.data().faerreste) {
        await setDoc(plads, {
          navn: bruger.email.split('@')[0],
          faerreste: egneTraek.current,
          opdateret: Date.now(),
        });
      }
    } catch (f) {
      console.warn('gemParti fejlede:', f.code, f.message);
      setGemStatus(`Kunne ikke gemmes (${f.code}).`);

      gemt.current = false;
    }
  }

  function nytSpil() {
    spil.reset();
    setStilling(spil.fen());
    setValgt(null);
    setLovlige([]);
    setGemStatus('');

    egneTraek.current = 0;
    egenTid.current = 0;
    turStartet.current = null;
    gemt.current = false;
  }

  return (
    <View style={styles.side}>
      <Text style={styles.status}>{status(spil)}</Text>

      {moderComputer && (
        <Text style={styles.taellere}>
          Dine træk: {egneTraek.current} · Din tid: {tidTekst(egenTid.current)}
        </Text>
      )}

      <Braet
        stilling={stilling}
        vendt={moderComputer && farve === 'b'}
        valgt={valgt}
        lovlige={lovlige}
        onVaelg={vaelgFelt}
      />

      {gemStatus === 'gemmer' ? <Text style={styles.gemmer}>Gemmer...</Text> : null}
      {gemStatus === 'gemt' ? <Text style={styles.gemt}>Parti gemt</Text> : null}

      {gemStatus && gemStatus !== 'gemmer' && gemStatus !== 'gemt' ? (
        <View style={styles.knap}>
          <Text style={styles.fejl}>{gemStatus}</Text>
          <Button title="Prøv at gemme igen" onPress={gemParti} />
        </View>
      ) : null}

      <View style={styles.knap}>
        <Button title="Nyt parti" onPress={nytSpil} />
      </View>
    </View>
  );
}

function status(spil) {
  if (spil.isCheckmate()) {
    return spil.turn() === 'w' ? 'Skakmat -- sort vinder' : 'Skakmat -- hvid vinder';
  }

  if (spil.isDraw()) return 'Remis';

  const iTur = spil.turn() === 'w' ? 'Hvid' : 'Sort';
  return spil.isCheck() ? `${iTur} er i skak` : `${iTur} har turen`;
}

const styles = StyleSheet.create({
  side: {
    flex: 1,
    alignItems: 'center',
  },
  status: {
    fontSize: 16,
    marginBottom: 4,
  },
  taellere: {
    color: '#666',
    fontSize: 13,
    marginBottom: 8,
  },
  fejl: {
    color: '#b00020',
    marginBottom: 8,
    textAlign: 'center',
  },
  gemmer: {
    color: '#666',
    marginTop: 12,
  },
  gemt: {
    color: '#1b7f3b',
    marginTop: 12,
  },
  knap: {
    marginTop: 16,
  },
});
