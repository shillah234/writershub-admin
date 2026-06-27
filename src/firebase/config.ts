import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
    apiKey: "AIzaSyDD2myC5ozqo8gO549wL-hJbK05iBttk_8",
    authDomain: "writershub-a9e27.firebaseapp.com",
    projectId: "writershub-a9e27",
    storageBucket: "writershub-a9e27.firebasestorage.app",
    messagingSenderId: "629419616878",
    appId: "1:629419616878:android:86e4bc91fd97a857d4947f"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);