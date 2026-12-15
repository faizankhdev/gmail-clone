
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, MailCheck } from "lucide-react";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const router = useRouter();
  const { user, loading, signup, googleLogin } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [user, loading, router]);

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);

    try {
      await signup(name.trim(), email.trim(), password);
      setSuccess("Account created! Check your email and verify your account before signing in.");
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create account.");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignup = async () => {
    setError("");
    setBusy(true);

    try {
      await googleLogin();
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Google sign-up failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f8fc] px-4 py-10">
      <div className="w-full max-w-[450px] rounded-[28px] border border-[#e0e3e7] bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-7 text-center">
          <div className="mb-4 flex justify-center">
            <MailCheck size={38} className="text-[#4285f4]" />
          </div>
          <h1 className="text-[28px] font-normal text-[#202124]">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-[#5f6368]">
            Get started with Gmail Clone
          </p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm text-[#3c4043]">Name</label>
            <input
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="h-11 w-full rounded-md border border-[#dadce0] px-3 text-sm outline-none focus:border-[#1a73e8]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#3c4043]">Email</label>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="h-11 w-full rounded-md border border-[#dadce0] px-3 text-sm outline-none focus:border-[#1a73e8]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#3c4043]">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="h-11 w-full rounded-md border border-[#dadce0] px-3 pr-12 text-sm outline-none focus:border-[#1a73e8]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5f6368]"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm text-[#3c4043]">
              Confirm password
            </label>
            <input
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              className="h-11 w-full rounded-md border border-[#dadce0] px-3 text-sm outline-none focus:border-[#1a73e8]"
            />
          </div>

          {error && (
            <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="h-11 w-full rounded-full bg-[#0b57d0] text-sm font-medium text-white hover:bg-[#0842a0] disabled:opacity-60"
          >
            {busy ? "Creating account..." : "Create account"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#e0e3e7]" />
          <span className="text-xs text-[#5f6368]">OR</span>
          <div className="h-px flex-1 bg-[#e0e3e7]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleSignup}
          disabled={busy}
          className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-[#dadce0] text-sm font-medium text-[#3c4043] hover:bg-[#f8fafd] disabled:opacity-60"
        >
          <span className="font-bold text-[#4285f4]">G</span>
          Sign up with Google
        </button>

        <p className="mt-7 text-center text-sm text-[#5f6368]">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-[#0b57d0] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
