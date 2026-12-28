
"use client";

import {
  createContext,
  useCallback,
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
  type User,
} from "firebase/auth";

import { auth, googleProvider } from "@/lib/firebase";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  gmailAccessToken: string | null;
  signup: (name: string, email: string, password: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  googleLogin: () => Promise<void>;
  connectGmail: () => Promise<string>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  resendVerification: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function clearOldGmailTokens() {
  if (typeof window === "undefined") return;

  localStorage.removeItem("gmail-api-access-token");
  localStorage.removeItem("gmail-api-token-user");
  localStorage.removeItem("gmail-api-token-expiry");
  localStorage.removeItem("gmail-api-token-scope");
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Gmail API access is not used in this application.
  const gmailAccessToken: string | null = null;

  useEffect(() => {
    clearOldGmailTokens();

    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);
        setLoading(false);
      },
      (error) => {
        console.error("Authentication state error:", error);
        setUser(null);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const credential = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await updateProfile(credential.user, {
        displayName: name.trim(),
      });

      await sendEmailVerification(credential.user);

      setUser(credential.user);
    },
    []
  );

  const login = useCallback(
    async (email: string, password: string) => {
      const credential = await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      await credential.user.reload();

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error("Unable to load your account.");
      }

      if (!currentUser.emailVerified) {
        await signOut(auth);
        setUser(null);

        throw new Error(
          "Please verify this email before logging in."
        );
      }

      setUser(currentUser);
    },
    []
  );

  const googleLogin = useCallback(async () => {
    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    setUser(result.user);
  }, []);

  const connectGmail = useCallback(async (): Promise<string> => {
    throw new Error(
      "Gmail API connection is disabled. Google sign-in is used for authentication only."
    );
  }, []);

  const logout = useCallback(async () => {
    clearOldGmailTokens();

    setUser(null);

    await signOut(auth);
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const resendVerification = useCallback(async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Please log in first.");
    }

    await currentUser.reload();

    const refreshedUser = auth.currentUser;

    if (!refreshedUser) {
      throw new Error("Unable to load your account.");
    }

    if (refreshedUser.emailVerified) {
      throw new Error("Your email is already verified.");
    }

    await sendEmailVerification(refreshedUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      setUser(null);
      return;
    }

    await currentUser.reload();

    setUser(auth.currentUser);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        gmailAccessToken,
        signup,
        login,
        googleLogin,
        connectGmail,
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
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}
