const firebaseConfig = {
  apiKey: "AIzaSyAKxzBC-aVb7IPXzHWfDob4_Xp9hW6F3NE",
  authDomain: "gdg-project-2072d.firebaseapp.com",
  projectId: "gdg-project-2072d",
  storageBucket: "gdg-project-2072d.firebasestorage.app",
  messagingSenderId: "1064313253748",
  appId: "1:1064313253748:web:a991dd68b3b2820464c621",
  measurementId: "G-ZV62KDGT0Y"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();

windows.db=db;
windows.auth=auth;