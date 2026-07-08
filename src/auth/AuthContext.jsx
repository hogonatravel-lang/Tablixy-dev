import { createContext, useContext, useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { DEMO_ACCOUNTS } from "../data/dummyData";
import { getRegisteredUser, saveRegisteredUser } from "../data/store";
import { useFirebase } from "../config/env";
import { auth, db } from "../firebase/firebase";

const AuthContext = createContext();
const SESSION_KEY = "tablixy_session";

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const setSession = (session) => {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    setUser({ uid: session.uid, email: session.email });
    setProfile(session);
  };

  useEffect(() => {
    if (useFirebase() && auth) {
      const unsub = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          const snap = await getDoc(doc(db, "users", fbUser.uid));
          if (snap.exists()) {
            const session = { uid: fbUser.uid, email: fbUser.email, ...snap.data() };
            setUser({ uid: fbUser.uid, email: fbUser.email });
            setProfile(session);
            localStorage.setItem(SESSION_KEY, JSON.stringify(session));
          }
        } else {
          try {
            const saved = localStorage.getItem(SESSION_KEY);
            if (saved) {
              const session = JSON.parse(saved);
              if (Object.values(DEMO_ACCOUNTS).some((a) => a.email === session.email)) {
                setUser({ uid: session.uid, email: session.email });
                setProfile(session);
              } else {
                localStorage.removeItem(SESSION_KEY);
                setUser(null);
                setProfile(null);
              }
            }
          } catch {
            localStorage.removeItem(SESSION_KEY);
          }
        }
        setLoading(false);
      });
      return unsub;
    }

    try {
      const saved = localStorage.getItem(SESSION_KEY);
      if (saved) {
        const session = JSON.parse(saved);
        setUser({ uid: session.uid, email: session.email });
        setProfile(session);
      }
    } catch {
      localStorage.removeItem(SESSION_KEY);
    }
    setLoading(false);
  }, []);

  const login = async ({ email, password, role }) => {
    const normalized = email.trim().toLowerCase();

    const demo = Object.values(DEMO_ACCOUNTS).find(
      (a) => a.email === normalized && a.password === password
    );
    if (demo) {
      const session = { ...demo };
      setSession(session);
      return { ok: true, profile: session };
    }

    if (useFirebase() && auth) {
      try {
        const cred = await signInWithEmailAndPassword(auth, normalized, password);
        const snap = await getDoc(doc(db, "users", cred.user.uid));
        if (!snap.exists()) {
          return { ok: false, error: "User profile not found." };
        }
        const data = snap.data();
        if (role && data.role !== role) {
          return { ok: false, error: `This account is registered as ${data.role}` };
        }
        const session = { uid: cred.user.uid, email: normalized, ...data };
        setSession(session);
        return { ok: true, profile: session };
      } catch (err) {
        return { ok: false, error: err.message || "Invalid credentials" };
      }
    }

    const registered = getRegisteredUser(normalized);
    if (registered && registered.password === password) {
      if (role && registered.role !== role) {
        return { ok: false, error: `This account is registered as ${registered.role}` };
      }
      const session = { ...registered };
      delete session.password;
      setSession(session);
      return { ok: true, profile: session };
    }

    if (!role) return { ok: false, error: "Please select a role" };
    if (!normalized || !password)
      return { ok: false, error: "Email and password are required" };

    return { ok: false, error: "Invalid credentials. Register or use demo account." };
  };

  const registerWithFirebase = async ({ email, password, profile: userProfile }) => {
    if (!useFirebase() || !auth) return { ok: false, error: "Firebase not enabled" };
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const userDoc = { ...userProfile, email, uid: cred.user.uid };
      delete userDoc.password;
      saveRegisteredUser({ ...userDoc, password });
      setSession(userDoc);
      return { ok: true, user: userDoc };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };

  const logout = async () => {
    localStorage.removeItem(SESSION_KEY);
    if (useFirebase() && auth) {
      try {
        await signOut(auth);
      } catch {
        /* ignore */
      }
    }
    setUser(null);
    setProfile(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, profile, loading, login, logout, setSession, registerWithFirebase }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
