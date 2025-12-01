// ---------------------------------------------
// Firebase Config (V8 Compatible)
// ---------------------------------------------
var firebaseConfig = {
    apiKey: "AIzaSyAKFxqF92uXjQdOp84xZbnE0zReZ9Rmk58",
    authDomain: "studnt-techer-appoment-system.firebaseapp.com",
    projectId: "studnt-techer-appoment-system",
    storageBucket: "studnt-techer-appoment-system.appspot.com",
    messagingSenderId: "423400431848",
    appId: "1:423400431848:web:a27a9f0bc9c45a244d695d"
};

// ---------------------------------------------
// Initialize Firebase (V8)
// ---------------------------------------------
firebase.initializeApp(firebaseConfig);

// Global references
const auth = firebase.auth();
const db   = firebase.firestore();
