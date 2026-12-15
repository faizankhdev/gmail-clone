
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  EmailAuthProvider,
  linkWithCredential,
  type User,
} from "firebase/auth";

import { auth, googleProvider } from "@/lib/firebase";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signup: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const signup = async (name: string, email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();

    let credential;

    try {
      credential = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password
      );
    } catch (error) {
      const errorCode = (error as { code?: string }).code;

      if (errorCode !== "auth/email-already-in-use") {
        throw error;
      }

      const googleResult = await signInWithPopup(auth, googleProvider);

      const googleUser = googleResult.user;

      if (googleUser.email?.toLowerCase() !== normalizedEmail) {
        await signOut(auth);
        throw new Error(
          "Please select the same Google account as the email you entered."
        );
      }

      try {
        const emailCredential = EmailAuthProvider.credential(
          normalizedEmail,
          password
        );

        await linkWithCredential(googleUser, emailCredential);
        await signOut(auth);
      } catch (linkError) {
        await signOut(auth);
        throw linkError;
      }

      return;
    }

    await updateProfile(credential.user, {
      displayName: name,
    });

    await sendEmailVerification(credential.user);
    await signOut(auth);
  };

  const login = async (email: string, password: string) => {
    const credential = await signInWithEmailAndPassword(
      auth,
      email.trim().toLowerCase(),
      password
    );

    await credential.user.reload();

    if (!credential.user.emailVerified) {
      await signOut(auth);
      throw new Error(
        "Please verify your email before logging in. Check your inbox."
      );
    }
  };

  const googleLogin = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const logout = async () => {
    await signOut(auth);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim().toLowerCase());
  };

  const resendVerification = async () => {
    if (!auth.currentUser) {
      throw new Error("Please sign in again to resend verification.");
    }

    await sendEmailVerification(auth.currentUser);
  };

  const refreshUser = async () => {
    if (!auth.currentUser) return;

    await auth.currentUser.reload();
    setUser(auth.currentUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signup,
        login,
        googleLogin,
        logout,
        resetPassword,
        resendVerification,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
