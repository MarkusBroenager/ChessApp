# ChessApp

En skak-app til mobilen, bygget med **React Native** og **Expo**. Man logger ind
med e-mail, spiller enten mod en anden person på den samme telefon eller mod en
simpel computermodstander, og hvert parti mod computeren bliver gemt i skyen
med antal træk og hvor lang tid man selv brugte på at tænke.

Spillereglerne håndteres af [chess.js](https://github.com/jhlywa/chess.js) —
appen tegner brættet og holder styr på resten.

## Hvad appen kan

| Skærm | Hvad der sker |
| --- | --- |
| **Login** | Opret konto eller log ind med e-mail og adgangskode |
| **Nyt parti** | Vælg modstander (lokalt eller computer) og din farve |
| **Parti** | Selve brættet. Lovlige træk markeres grønt, det valgte felt gult |
| **Dine partier** | Dine seneste 10 partier mod computeren |
| **Scoreboard** | Hvem har slået computeren på færrest træk |

Man forbliver logget ind mellem app-start, og både historik og scoreboard
opdateres live uden at man skal hente siden igen.

## Kom i gang

Man skal have [Node.js](https://nodejs.org) installeret, og **Expo Go** på sin
telefon ([App Store](https://apps.apple.com/app/expo-go/id982107779) ·
[Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)).

```powershell
npm install
```

```powershell
npx expo start
```

Scan QR-koden med kameraet (iOS) eller inde i Expo Go (Android). Telefonen og
computeren skal være på **det samme Wi-Fi**.

Virker det ikke, så prøv tunnel-tilstand, som går uden om netværket:

```powershell
npx expo start --tunnel
```

## Interessante steder i koden

### Login skal overleve, at appen lukkes

![Firebase-opsætning](docs/billeder/1-firebase-persistence.svg)

Det her var et problem der tog mig noget tid at løse. Bruger man
`getAuth()` som i en webapp, bliver brugeren logget ud, hver gang appen lukkes
— Firebase har som standard ingen steder at gemme sessionen på en telefon.

`initializeAuth` med `getReactNativePersistence(AsyncStorage)` fortæller
Firebase, hvor den skal lægge sessionen. Uden linje 18 ville man skulle logge
ind hver eneste gang.

### Hele appen hænger på én lytter

![Auth-gate i App.js](docs/billeder/2-auth-gate.svg)

Der er ingen "log ind"-knap, der navigerer nogen steder hen. I stedet lytter
`onAuthStateChanged` på, om der er en bruger, og `App` vælger simpelthen, hvad
der skal vises.

De to fremhævede linjer er hele logikken:

- `if (!klar) return null` — vi ved endnu ikke, om der er en gemt session.
  Uden denne linje ville login-skærmen blinke forbi i et øjeblik, hver gang
  appen åbnes.
- `if (!bruger) return <LoginSkaerm />` — ingen bruger, ingen navigation.

Logger man ud et vilkårligt sted i appen, fyrer lytteren, `bruger` bliver
`null`, og man er tilbage på login-skærmen. Der skal ikke skrives kode til det
nogen af stederne. Det var en smart løsning jeg ikke kendte til før denne opgave, så derfor fremhæver jeg det.

### En bonde, der nægtede at være hvid

![Brikkerne i Braet.js](docs/billeder/3-brikker.svg)

Brikkerne er almindelige Unicode-tegn, farvet med `color` i en `<Text>`. Det
virkede for alle brikker undtagen bonden, som var sort for begge spillere.

Årsagen: **U+265F (bonde) er det eneste af de seks tegn, der står på Unicodes
emoji-liste.** iOS vælger derfor sin farve-emoji-font til netop det tegn, og en
farve-emoji ignorerer `color`.

Løsningen er `U+FE0E`, en usynlig variationsvælger, der betyder "tegn dette
som tekst, ikke som emoji". Her fik jeg lidt AI hjælp.

Filen indeholder tegnet direkte, hvilket er skrøbeligt — det kan ikke ses, og
en oprydning kan fjerne det uden at nogen opdager det.
Skriver man det som en escape, kan det ses i koden som dette:

```javascript
const BRIKKER = { p: '\u265F\uFE0E', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
```

### Brættet vendes med to linjer

![feltNavn i Braet.js](docs/billeder/4-feltnavn.svg)

Spiller man sort, skal brættet vendes om. Det ville være en mulighed at lave to
sæt data, men det fandt jeg ud af ikke var nødvendigt.

Rækkerne vendes visuelt med `reverse()`, og så oversætter `feltNavn`
én position på skærmen til et feltnavn. De to fremhævede linjer er hele
forskellen mellem de to spillere — resten af brættet aner ikke, hvilken vej det
vender.

### Computermodstanderen

![vaelgComputerTraek i SpilSkaerm.js](docs/billeder/5-computertraek.svg)

Computeren kigger kun ét træk frem: den tager den mest værdifulde brik den kan
få fat i, og rykker ellers tilfældigt. Ingen søgning og ingen stillingsvurdering.

To steder der er værd at bemærke:

- **Linje 15** giver træk uden slag (altså træk der ikke tager en modstanders brik) værdien 0, hvilket gør at alle
  ikke-slående træk ender i den samme pulje.
- **Linje 25** vælger tilfældigt blandt de træk, der deler førstepladsen. Uden
  det ville computeren spille nøjagtig det samme parti hver gang.

Den er nem at slå, men den straffer en hvis man efterlader en brik i slag.

### Et parti må kun gemmes én gang

![Gemningen i SpilSkaerm.js](docs/billeder/6-gemning.svg)

`useEffect` kører efter hver eneste ændring af stillingen, og `isGameOver()`
bliver ved med at være sand, når partiet først er slut. Uden `gemt.current` ville
det samme parti blive skrevet til databasen igen og igen.

`gemt` er en `useRef` og ikke en `useState`, fordi den skal ændre sig uden
at udløse en ny tegning af skærmen. Sattes den med `setState`, ville
ændringen selv starte den runde, som `gemt.current` skulle forhindre.

Rækkefølgen på linje 112 og 113 er vigtig: `gemt.current` sættes før skrivningen.
Lykkes skrivningen ikke, sættes `gemt` tilbage til `false` i `catch`, så
knappen "Prøv at gemme igen" kan virke.

## Filerne

| Fil | Ansvar |
| --- | --- |
| [`App.js`](App.js) | Auth-gate og navigation mellem de fire skærme |
| [`LoginSkaerm.js`](LoginSkaerm.js) | Login og oprettelse, med fejlbeskeder på dansk |
| [`OpsaetningSkaerm.js`](OpsaetningSkaerm.js) | Valg af modstander og farve, plus menuen |
| [`SpilSkaerm.js`](SpilSkaerm.js) | Partiet: træk, tidtagning, computer og gemning |
| [`Braet.js`](Braet.js) | Tegner de 64 felter og brikkerne |
| [`HistorikSkaerm.js`](HistorikSkaerm.js) | Dine seneste partier |
| [`ScoreboardSkaerm.js`](ScoreboardSkaerm.js) | Scoreboardet på tværs af brugere |
| [`firebase.js`](firebase.js) | Opsætning af Firebase |

### Sådan ligger dataene

```
users/{uid}/partier/{id}     farve, resultat, egneTraek, modstanderTraek, egenTidMs, sluttet

scoreboard/{uid}             navn, faerreste, opdateret
```

Partierne ligger under den enkelte bruger, fordi ingen andre skal kunne se dem.
Scoreboardet ligger fladt med brugerens `uid` som dokument-id, så alle kan læse
listen, men hver især kun kan skrive sin egen række.

## Rettelser og udvidelser

- **Kun partier mod computeren gemmes:** Et lokalt parti har ingen måde at skelne mellem dig og din modstander, og der er derfor intet der bliver gemt i forhold til disse spil. Det kunne være sjovt at gemme sine resultater mod sine venner eller andre spillere online i en fremtidig opdatering.
- **Afbrudte partier gemmes ikke:** Gemningen afhænger af `isGameOver()`, så
  forlader man skærmen midt i et parti, er det væk. Det er med vilje for at undgå at gemme spil ved fejltastning, men det
  betyder, at et parti man opgiver ikke tæller som et nederlag.
- **Computeren kigger kun ét træk frem.** En rigtig avanceret computermodstander med to-tre træks
  dybde ville være væsentligt stærkere og bedre som test af egne evner.
- **Ingen tidskontrol.** Tiden måles, men man kan ikke løbe tør for den.

## Fejlfinding til når man kører appen

| Fejl | Årsag |
| --- | --- |
| `auth/api-key-not-valid` | `firebaseConfig` er tom eller forkert (den burde være sat korrekt når man henter det ned) |
| Scoreboardet er tomt | Ingen har endnu vundet over computeren |
| QR-koden virker ikke | Forskelligt Wi-Fi — prøv `--tunnel` |
