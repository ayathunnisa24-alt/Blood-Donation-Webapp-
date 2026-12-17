import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  // For Firebase JS SDK v7.20.0 and later, measurementId is optional

  apiKey: "AIzaSyCEvOgIAYnwtyZZv5UxcVGvniFM4DC6BBo",
  authDomain: "classhub-575bf.firebaseapp.com",
  projectId: "classhub-575bf",
  storageBucket: "classhub-575bf.firebasestorage.app",
  messagingSenderId: "146222542529",
  appId: "1:146222542529:web:d5b3f64a6980bce0e66e40",
  measurementId: "G-VE3Q96CG5L"

};

export const db = getFirestore(initializeApp(firebaseConfig));
