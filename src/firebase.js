import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  // IMPORTANT: Use your actual original API key here
  apiKey: "AIzaSyB9gcXtwjY6wopAo5yFJ6kSHpNq3YUvlhc",
  authDomain: "careeriq-20996.firebaseapp.com",
  projectId: "careeriq-20996",
  storageBucket: "careeriq-20996.firebasestorage.app",
  messagingSenderId: "1035512681762",
  appId: "1:1035512681762:web:29efbc140661d2f603417b",
  measurementId: "G-VS94TXZFKV"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);