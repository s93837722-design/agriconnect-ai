import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { getCurrentUser, demoLogin, signOut } from "../services/authService";

// The user is cached in the browser for a fast first paint,
// then checked against the real Supabase session on load.

const STORAGE_KEY = "agriconnect_user";
const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeStoredUser(user) {
  try {
    if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable; the app still works for this session.
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  useEffect(() => {
    let active = true;

    getCurrentUser()
      .then((fresh) => {
        if (!active) return;
        setUser(fresh);
        writeStoredUser(fresh);
      })
      .catch(() => {});

    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT" && active) {
        setUser(null);
        writeStoredUser(null);
      }
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const saveUser = (nextUser) => {
    setUser(nextUser);
    writeStoredUser(nextUser);
  };

  const login = (nextUser) => saveUser(nextUser);
  const loginDemo = async (role) => saveUser(await demoLogin(role));
  const logout = async () => {
    await signOut();
    saveUser(null);
  };
  const updateUser = (changes) => saveUser({ ...user, ...changes });

  return (
    <AuthContext.Provider value={{ user, login, loginDemo, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
