import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyDWD59NjCUuYvKCp4VT-GNkwHuEyxCV25U",
  authDomain: "fb-crud-react-9848d.firebaseapp.com",
  projectId: "fb-crud-react-9848d",
  storageBucket: "fb-crud-react-9848d.firebasestorage.app",
  messagingSenderId: "1075203966973",
  appId: "1:1075203966973:web:afcd7e419f19215c55bb94"
};

// Inicializamos Firebase
const app = initializeApp(firebaseConfig);

// Objeto db: la conexión a Firestore que usan los componentes
export const db = getFirestore(app);