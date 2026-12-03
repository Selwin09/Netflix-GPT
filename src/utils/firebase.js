// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD3P6jDjDT7XeLPcr6fKiVXVIJ5kVE_5s8",
  authDomain: "netflixgpt-d9acc.firebaseapp.com",
  projectId: "netflixgpt-d9acc",
  storageBucket: "netflixgpt-d9acc.firebasestorage.app",
  messagingSenderId: "1034680136758",
  appId: "1:1034680136758:web:9af994756e7cd8e1e35497",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth();
