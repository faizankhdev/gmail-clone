
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login, googleLogin } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setBusy(true);

    try {
      await login(email.trim(), password);
      router.replace("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError("");
    setBusy(true);

    try {
      await googleLogin();
      router.replace("/");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Google sign-in failed."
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
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-[#5f6368]">
            Sign in to continue to Gmail Clone
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-[#3c4043]">
              Email
            </label>

            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-12 w-full rounded-md border border-[#dadce0] px-3 text-sm outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#3c4043]">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-12 w-full rounded-md border border-[#dadce0] px-3 pr-12 text-sm outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
              />

              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5f6368]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm font-medium text-[#0b57d0] hover:underline"
            >
              Forgot password?
            </Link>
          </div>

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="h-11 w-full rounded-full bg-[#0b57d0] text-sm font-medium text-white hover:bg-[#0842a0] disabled:opacity-60"
          >
            {busy ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#e0e3e7]" />
          <span className="text-xs text-[#5f6368]">OR</span>
          <div className="h-px flex-1 bg-[#e0e3e7]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={busy}
          className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-[#dadce0] text-sm font-medium text-[#3c4043] hover:bg-[#f8fafd] disabled:opacity-60"
        >
          <span className="font-bold text-[#4285f4]">G</span>
          Continue with Google
        </button>

        <p className="mt-8 text-center text-sm text-[#5f6368]">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-medium text-[#0b57d0] hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </main>
  );
}
