import React, { createContext, useContext, useState, useEffect } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import type { User as FirebaseUser } from 'firebase/auth';
import axios from 'axios';

// API Sync Endpoint
const API_URL = import.meta.env.VITE_API_BASE_URL 
  ? `${import.meta.env.VITE_API_BASE_URL}/api` 
  : 'http://localhost:8000/api';

export interface UserSession {
  uid: string;
  name: string;
  email: string;
  photoUrl?: string;
  created_at?: string;
}

interface AuthContextType {
  user: UserSession | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  isSimulated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Firebase Initialization
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || ''
};

let auth: any = null;
const isConfigured = !!firebaseConfig.apiKey && firebaseConfig.apiKey !== 'YOUR_API_KEY';

if (isConfigured) {
  try {
    if (getApps().length === 0) {
      initializeApp(firebaseConfig);
    }
    auth = getAuth();
  } catch (e) {
    console.error('Firebase Auth failed to initialize:', e);
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync user record to MongoDB users collection
  const syncUserToBackend = async (uid: string, name: string, email: string, photoUrl?: string) => {
    try {
      await axios.post(`${API_URL}/users`, {
        uid,
        name,
        email,
        photo_url: photoUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
      });
    } catch (err) {
      console.error('Failed to sync authenticated user to MongoDB backend:', err);
    }
  };

  useEffect(() => {
    if (isConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
        if (fbUser) {
          const sessionUser: UserSession = {
            uid: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
            email: fbUser.email || '',
            photoUrl: fbUser.photoURL || undefined
          };
          setUser(sessionUser);
          await syncUserToBackend(sessionUser.uid, sessionUser.name, sessionUser.email, sessionUser.photoUrl);
        } else {
          setUser(null);
        }
        setLoading(false);
      });
      return unsubscribe;
    } else {
      // Sandbox Simulation Mode
      const savedUser = localStorage.getItem('sbi_lifepulse_auth_user');
      if (savedUser) {
        try {
          setUser(JSON.parse(savedUser));
        } catch (e) {
          localStorage.removeItem('sbi_lifepulse_auth_user');
        }
      }
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      if (isConfigured && auth) {
        const credentials = await signInWithEmailAndPassword(auth, email, password);
        const fbUser = credentials.user;
        const sessionUser: UserSession = {
          uid: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
          email: fbUser.email || '',
          photoUrl: fbUser.photoURL || undefined
        };
        setUser(sessionUser);
        await syncUserToBackend(sessionUser.uid, sessionUser.name, sessionUser.email, sessionUser.photoUrl);
      } else {
        // Mock Login Flow mapping to seeded user accounts for seamless local debugging
        let uid = 'aarav_101';
        let name = 'Aarav Sharma';
        if (email.includes('neha')) {
          uid = 'neha_202';
          name = 'Neha Patel';
        } else if (email.includes('rajesh')) {
          uid = 'rajesh_303';
          name = 'Rajesh Kumar';
        } else if (email.includes('amit')) {
          uid = 'amit_404';
          name = 'Amit Sen';
        } else {
          // New simulated user
          uid = `user_${email.replace(/[^a-zA-Z0-9]/g, '_')}`;
        }
        
        const sessionUser: UserSession = {
          uid,
          name,
          email,
          photoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
        };
        setUser(sessionUser);
        localStorage.setItem('sbi_lifepulse_auth_user', JSON.stringify(sessionUser));
        await syncUserToBackend(sessionUser.uid, sessionUser.name, sessionUser.email, sessionUser.photoUrl);
      }
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    setLoading(true);
    try {
      if (isConfigured && auth) {
        const credentials = await createUserWithEmailAndPassword(auth, email, password);
        const fbUser = credentials.user;
        const sessionUser: UserSession = {
          uid: fbUser.uid,
          name: name,
          email: fbUser.email || '',
          photoUrl: undefined
        };
        setUser(sessionUser);
        await syncUserToBackend(sessionUser.uid, sessionUser.name, sessionUser.email, sessionUser.photoUrl);
      } else {
        // Mock Signup Flow
        const uid = `user_${email.replace(/[^a-zA-Z0-9]/g, '_')}`;
        const sessionUser: UserSession = {
          uid,
          name,
          email,
          photoUrl: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`
        };
        setUser(sessionUser);
        localStorage.setItem('sbi_lifepulse_auth_user', JSON.stringify(sessionUser));
        await syncUserToBackend(sessionUser.uid, sessionUser.name, sessionUser.email, sessionUser.photoUrl);
      }
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      if (isConfigured && auth) {
        const provider = new GoogleAuthProvider();
        const credentials = await signInWithPopup(auth, provider);
        const fbUser = credentials.user;
        const sessionUser: UserSession = {
          uid: fbUser.uid,
          name: fbUser.displayName || 'Google User',
          email: fbUser.email || '',
          photoUrl: fbUser.photoURL || undefined
        };
        setUser(sessionUser);
        await syncUserToBackend(sessionUser.uid, sessionUser.name, sessionUser.email, sessionUser.photoUrl);
      } else {
        // Mock Google Login Flow - Defaults to Aarav Sharma tech traveler persona
        const sessionUser: UserSession = {
          uid: 'aarav_101',
          name: 'Aarav Sharma',
          email: 'aarav.sharma@example.com',
          photoUrl: 'https://api.dicebear.com/7.x/initials/svg?seed=Aarav%20Sharma'
        };
        setUser(sessionUser);
        localStorage.setItem('sbi_lifepulse_auth_user', JSON.stringify(sessionUser));
        await syncUserToBackend(sessionUser.uid, sessionUser.name, sessionUser.email, sessionUser.photoUrl);
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      if (isConfigured && auth) {
        await signOut(auth);
      } else {
        localStorage.removeItem('sbi_lifepulse_auth_user');
      }
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, loginWithGoogle, logout, isSimulated: !isConfigured }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
