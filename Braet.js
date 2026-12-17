import { Chess } from 'chess.js';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';

const BRIKKER = { p: '♟︎', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };

const FELT = Math.floor(Math.min(Dimensions.get('window').width - 32, 360) / 8);

export default function Braet({ stilling, vendt, valgt, lovlige, onVaelg }) {
  const raekker = new Chess(stilling).board();

  const synlige = vendt
    ? [...raekker].reverse().map((raekke) => [...raekke].reverse())
    : raekker;

  return (
    <View>
      {synlige.map((raekke, r) => (
        <View key={r} style={styles.raekke}>
          {raekke.map((brik, k) => {
            const felt = feltNavn(r, k, vendt);

            const lys = (r + k) % 2 === 0;

            return (
              <Pressable
                key={felt}
                onPress={() => onVaelg(felt)}
                style={[
                  styles.felt,
                  lys ? styles.lys : styles.moerk,
                  lovlige.includes(felt) && styles.lovligt,
                  valgt === felt && styles.valgt,
                ]}
              >
                {brik && (
                  <Text
                    style={[
                      styles.brik,
                      brik.color === 'w' ? styles.hvid : styles.sort,
                    ]}
                  >
                    {BRIKKER[brik.type]}
                  </Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

function feltNavn(r, k, vendt) {
  const kolonne = vendt ? 7 - k : k;
  const raekke = vendt ? r : 7 - r;
  return 'abcdefgh'[kolonne] + (raekke + 1);
}

const styles = StyleSheet.create({
  raekke: {
    flexDirection: 'row',
  },
  felt: {
    width: FELT,
    height: FELT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lys: {
    backgroundColor: '#f0d9b5',
  },
  moerk: {
    backgroundColor: '#b58863',
  },
  lovligt: {
    backgroundColor: '#a9c98a',
  },
  valgt: {
    backgroundColor: '#f7ec74',
  },
  brik: {
    fontSize: FELT * 0.7,
  },
  hvid: {
    color: '#fff',
  },
  sort: {
    color: '#000',
  },
});
