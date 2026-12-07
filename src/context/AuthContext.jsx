import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import { auth } from "../firebase";

const AuthContext = createContext();

const DEMO_USER = {
  uid: "demo-guest",
  email: "Mode Demo",
  isDemo: true,
};

const DEMO_DISMISSED_KEY = "keuanganku_demo_exited_v1";

export const AuthProvider = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [demoMode, setDemoMode] = useState(() => {
    try {
      return sessionStorage.getItem(DEMO_DISMISSED_KEY) !== "1";
    } catch {
      return true;
    }
  });
  const [loading, setLoading] = useState(true);

  const register = async (email, password) => {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    setDemoMode(false);
    return res;
  };

  const login = async (email, password) => {
    const res = await signInWithEmailAndPassword(auth, email, password);
    setDemoMode(false);
    return res;
  };

  const enterDemo = () => {
    try {
      sessionStorage.removeItem(DEMO_DISMISSED_KEY);
    } catch {
      // Ignore storage error
    }
    setDemoMode(true);
  };

  const logout = async () => {
    if (firebaseUser) {
      await signOut(auth);
    }
    try {
      sessionStorage.setItem(DEMO_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage error
    }
    setDemoMode(false);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setFirebaseUser(currentUser);
      if (currentUser) {
        setDemoMode(false);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const user = firebaseUser || (demoMode ? DEMO_USER : null);
  const isDemo = !firebaseUser && demoMode;

  return (
    <AuthContext.Provider value={{ user, isDemo, register, login, logout, enterDemo, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
