import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { doc, setDoc } from 'firebase/firestore';

interface User {
  uid: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signup: (email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  authGateOpen: boolean;
  openAuthGate: (redirectLabel?: string) => void;
  closeAuthGate: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authGateOpen, setAuthGateOpen] = useState(false);

  useEffect(() => {
    // If the auth service is unreachable (offline, blocked network), don't hold
    // the whole app hostage behind the spinner — show it signed out instead.
    const fallback = setTimeout(() => setLoading(false), 4000);

    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        clearTimeout(fallback);
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
          });
        } else {
          setUser(null);
        }
        setLoading(false);
      },
      () => {
        clearTimeout(fallback);
        setLoading(false);
      }
    );

    return () => {
      clearTimeout(fallback);
      unsubscribe();
    };
  }, []);

  const signup = async (email: string, password: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);

    try {
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: userCredential.user.email,
        createdAt: new Date(),
      });
    } catch (error: any) {
      console.warn('Failed to create user profile:', error);
    }

    setUser({
      uid: userCredential.user.uid,
      email: userCredential.user.email || email,
    });
  };

  const login = async (email: string, password: string) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);

    setUser({
      uid: userCredential.user.uid,
      email: userCredential.user.email || email,
    });
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const openAuthGate = () => setAuthGateOpen(true);
  const closeAuthGate = () => setAuthGateOpen(false);

  const value = {
    user,
    loading,
    signup,
    login,
    logout,
    authGateOpen,
    openAuthGate,
    closeAuthGate,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
