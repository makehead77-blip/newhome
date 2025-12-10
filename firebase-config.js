// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSy8hn9Z7uG57PYcndaVWczmCrwf5wChCEPW",
    authDomain: "new-home-8ed3f.firebaseapp.com",
    projectId: "new-home-8ed3f",
    storageBucket: "new-home-8ed3f.appspot.com",
    messagingSenderId: "1935220717936",
    appId: "1:1935220717936:web:98ec6d13e5e91165d5a27",
    measurementId: "G-4V0KEXVECY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { app, db, analytics };
