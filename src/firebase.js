import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getStorage } from "firebase/storage"


const firebaseConfig = {
  apiKey: "AIzaSyBnFWMDnG6HSKZirwdS2A31C0HF7DHkHDs",
  authDomain: "loopwise-1a2b5.firebaseapp.com",
  projectId: "loopwise-1a2b5",
  storageBucket: "loopwise-1a2b5.firebasestorage.app",
  messagingSenderId: "899356826983",
  appId: "1:899356826983:web:a94101df110b685820a3c2",
}

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const storage = getStorage(app)
export default app