"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, LoaderCircle } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { googleLogin } = useAuth();

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleGoogleLogin = async () => {
    setError("");
    setBusy(true);

    try {
      await googleLogin();
      router.replace("/");
    } catch (err) {
      console.error("Google login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Google sign-in failed. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f8fc] px-4 py-10">
      <div className="w-full max-w-[450px] rounded-[28px] border border-[#e0e3e7] bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-8 text-center">
          <div className="mb-5 flex justify-center">
            <Mail size={38} className="text-[#4285f4]" />
          </div>

          <h1 className="text-[28px] font-normal text-[#202124]">
            Welcome to Gmail Clone
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#5f6368]">
            Sign in with your existing Google account to access
            your Gmail messages.
          </p>
        </div>

        {error && (
          <p className="mb-5 rounded-md bg-red-50 px-3 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={busy}
          className="flex h-12 w-full items-center justify-center gap-3 rounded-full border border-[#dadce0] text-sm font-medium text-[#3c4043] transition-colors hover:bg-[#f8fafd] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? (
            <>
              <LoaderCircle size={19} className="animate-spin" />
              Connecting to Google...
            </>
          ) : (
            <>
              <svg
                width="20"
                height="20"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.27 5.64c4.25-3.93 7.5-9.73 7.5-17.29Z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.54 28.59A14.5 14.5 0 0 1 9.5 24c0-1.59.27-3.12.75-4.59l-7.98-6.19A23.92 23.92 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.98-6.19Z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.47 0 11.9-2.13 15.86-5.81l-7.27-5.64c-2.02 1.35-4.61 2.15-8.59 2.15-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                />
              </svg>

              Continue with Google
            </>
          )}
        </button>

        <p className="mt-7 text-center text-xs leading-5 text-[#80868b]">
          Your Google password is verified securely by Google.
          Gmail access is granted only after you approve the requested permissions.
        </p>
      </div>
    </main>
  );
}