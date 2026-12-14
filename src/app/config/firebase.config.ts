
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

// Firebase project configuration
export const firebaseConfig = {
  apiKey: "AIzaSyCya0HJfkq2YxJSKD0K0ZHrkIbrwhJR7ho",
  authDomain: "budgettrackingwebsite.firebaseapp.com",
  databaseURL: "https://budgettrackingwebsite-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "budgettrackingwebsite",
  storageBucket: "budgettrackingwebsite.firebasestorage.app",
  messagingSenderId: "70751675024",
  appId: "1:70751675024:web:d0217b251e5b85d0a72e15"
};

// Initialize Firebase
export const firebaseApp = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const firebaseAuth = getAuth(firebaseApp);

// Shared database URL
export const BASE_URL =
  firebaseConfig.databaseURL.replace(/\/$/, '');
