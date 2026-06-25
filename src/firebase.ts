import { initializeApp } from 'firebase/app';
import { getDatabase, ref } from 'firebase/database';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp({
  ...firebaseConfig,
  databaseURL: "https://saban-ai-drive-default-rtdb.europe-west1.firebasedatabase.app"
});

export const database = getDatabase(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export { ref };
