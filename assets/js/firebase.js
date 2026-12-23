/* Satu tempat untuk konfigurasi Firebase. Dalam mod demo, import map (versi.js) menggantikan SDK ini. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.11.1/firebase-app.js";
import {
  getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut,
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-auth.js";
import {
  collection, deleteField, doc, getDocs, getFirestore, onSnapshot, query, runTransaction,
  serverTimestamp, updateDoc, where, writeBatch,
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-firestore.js";
import {
  getDownloadURL, getStorage, ref, uploadBytes,
} from "https://www.gstatic.com/firebasejs/10.11.1/firebase-storage.js";

const app = initializeApp({
  apiKey: "AIzaSyCUP1GicCdH32LxTw692YwZbCJlsCwTvRs",
  authDomain: "ukm-eziparcel-c71bc.firebaseapp.com",
  projectId: "ukm-eziparcel-c71bc",
  storageBucket: "ukm-eziparcel-c71bc.appspot.com",
  messagingSenderId: "409550515516",
  appId: "1:409550515516:web:b47a453305b80f69028239",
});

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storan = getStorage(app);

export {
  collection, deleteField, doc, getDocs, getDownloadURL, onAuthStateChanged, onSnapshot, query, ref,
  runTransaction, sendPasswordResetEmail, serverTimestamp, signInWithEmailAndPassword, signOut,
  updateDoc, uploadBytes, where, writeBatch,
};
