import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyCrtfG0x64BzmHcumlUM7BmcTogmLCDR5w",
    authDomain: "naya-expence.firebaseapp.com",
    projectId: "naya-expence",
    storageBucket: "naya-expence.firebasestorage.app",
    messagingSenderId: "1005329103945",
    appId: "1:1005329103945:web:8e6fd73844f75a9f5ed398",
    measurementId: "G-2M37Q80MK7"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
