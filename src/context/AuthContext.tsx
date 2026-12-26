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
  linkWithPopup,
  reauthenticateWithPopup,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  type User,
  type UserCredential,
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

const TOKEN_KEY = "gmail-api-access-token";
const TOKEN_USER_KEY = "gmail-api-token-user";
const TOKEN_EXPIRY_KEY = "gmail-api-token-expiry";

const TOKEN_LIFETIME = 55 * 60 * 1000;

function clearToken() {
  if (typeof window === "undefined") return;

  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(TOKEN_USER_KEY);
  localStorage.removeItem(TOKEN_EXPIRY_KEY);
}

function getStoredToken(uid: string): string | null {
  if (typeof window === "undefined") return null;

  try {
    const savedUser = localStorage.getItem(TOKEN_USER_KEY);
    const savedToken = localStorage.getItem(TOKEN_KEY);
    const expiry = Number(localStorage.getItem(TOKEN_EXPIRY_KEY));

    if (
      savedUser !== uid ||
      !savedToken ||
      !expiry ||
      Date.now() >= expiry
    ) {
      clearToken();
      return null;
    }

    return savedToken;
  } catch (error) {
    console.error("Unable to read Gmail token:", error);
    return null;
  }
}

function saveToken(token: string, uid: string) {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(TOKEN_USER_KEY, uid);
    localStorage.setItem(
      TOKEN_EXPIRY_KEY,
      String(Date.now() + TOKEN_LIFETIME)
    );
  } catch (error) {
    console.error("Unable to save Gmail token:", error);

    throw new Error(
      "Unable to save Gmail connection. Please allow browser storage and try again."
    );
  }
}

function hasGoogleProvider(user: User): boolean {
  return user.providerData.some(
    (provider) => provider.providerId === "google.com"
  );
}

function getGoogleCredential(result: UserCredential) {
  return GoogleAuthProvider.credentialFromResult(result);
}

async function getGmailTokenFromResult(
  result: UserCredential
): Promise<string> {
  const credential = getGoogleCredential(result);
  const accessToken = credential?.accessToken;

  if (!accessToken) {
    throw new Error(
      "Google did not return a Gmail access token. Please allow Gmail permissions and try again."
    );
  }

  const googleProviderData = result.user.providerData.find(
    (item) => item.providerId === "google.com"
  );

  const googleEmail = googleProviderData?.email;
  const firebaseEmail = result.user.email;

  if (
    googleEmail &&
    firebaseEmail &&
    googleEmail.toLowerCase() !== firebaseEmail.toLowerCase()
  ) {
    throw new Error(
      "The Google email does not match this account."
    );
  }

  saveToken(accessToken, result.user.uid);

  return accessToken;
}

async function requestGmailAccess(user: User): Promise<string> {
  const result = hasGoogleProvider(user)
    ? await reauthenticateWithPopup(user, googleProvider)
    : await linkWithPopup(user, googleProvider);

  return getGmailTokenFromResult(result);
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [gmailAccessToken, setGmailAccessToken] =
    useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (currentUser) => {
        setUser(currentUser);

        if (currentUser) {
          setGmailAccessToken(getStoredToken(currentUser.uid));
        } else {
          setGmailAccessToken(null);
          clearToken();
        }

        setLoading(false);
      },
      (error) => {
        console.error("Authentication state error:", error);
        setUser(null);
        setGmailAccessToken(null);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (
        event.key !== TOKEN_KEY &&
        event.key !== TOKEN_USER_KEY &&
        event.key !== TOKEN_EXPIRY_KEY
      ) {
        return;
      }

      const currentUser = auth.currentUser;

      setGmailAccessToken(
        currentUser ? getStoredToken(currentUser.uid) : null
      );
    };

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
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
      setGmailAccessToken(null);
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
        setGmailAccessToken(null);

        throw new Error(
          "Please verify this email before logging in."
        );
      }

      setUser(currentUser);

      const savedToken = getStoredToken(currentUser.uid);

      if (savedToken) {
        setGmailAccessToken(savedToken);
        return;
      }

      const accessToken = await requestGmailAccess(currentUser);

      setUser(auth.currentUser);
      setGmailAccessToken(accessToken);
    },
    []
  );

  const googleLogin = useCallback(async () => {
    const result = await signInWithPopup(auth, googleProvider);

    const accessToken = await getGmailTokenFromResult(result);

    setUser(result.user);
    setGmailAccessToken(accessToken);
  }, []);

  const connectGmail = useCallback(async (): Promise<string> => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      throw new Error("Please log in before connecting Gmail.");
    }

    const accessToken = await requestGmailAccess(currentUser);

    setUser(auth.currentUser);
    setGmailAccessToken(accessToken);

    return accessToken;
  }, []);

  const logout = useCallback(async () => {
    clearToken();
    setGmailAccessToken(null);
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
      setGmailAccessToken(null);
      clearToken();
      return;
    }

    await currentUser.reload();

    const refreshedUser = auth.currentUser;

    setUser(refreshedUser);

    setGmailAccessToken(
      refreshedUser ? getStoredToken(refreshedUser.uid) : null
    );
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
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}