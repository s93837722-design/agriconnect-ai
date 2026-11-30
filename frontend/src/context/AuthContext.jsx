import { createContext, useContext, useState } from "react";
import { demoUsers } from "../data/demoUsers";

// DEMO AUTH ONLY. This stores a fake user in the browser so we can build the UI.
// It is NOT secure. In a later phase this will be replaced by Supabase Auth.

const STORAGE_KEY = "agriconnect_demo_user";
const AuthContext = createContext(null);

function readStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const saveUser = (nextUser) => {
    setUser(nextUser);
    try {
      if (nextUser) localStorage.setItem(STORAGE_KEY, JSON.stringify(nextUser));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be unavailable; the app still works for this session.
    }
  };

  const login = (nextUser) => saveUser(nextUser);
  const loginDemo = (role) => saveUser({ ...demoUsers[role] });
  const logout = () => saveUser(null);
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