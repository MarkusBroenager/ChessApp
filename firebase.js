import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

const firebaseConfig = {
  apiKey: "AIzaSyCwLFgHyTkl2PxiD2sPbSfzwkI3FX1SFyg",
  authDomain: "chessapp-21195.firebaseapp.com",
  projectId: "chessapp-21195",
  storageBucket: "chessapp-21195.firebasestorage.app",
  messagingSenderId: "717123944281",
  appId: "1:717123944281:web:0d161a70ddf371cd7b5648"
};

const app = initializeApp(firebaseConfig);
const database = getFirestore(app);
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export { app, database, auth };