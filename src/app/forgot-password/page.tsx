
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Mail } from "lucide-react";

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");
    setBusy(true);

    try {
      await resetPassword(email.trim());
      setMessage("Password reset email sent. Please check your inbox.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to send reset email.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f6f8fc] px-4">
      <div className="w-full max-w-[450px] rounded-[28px] border border-[#e0e3e7] bg-white p-8 shadow-sm sm:p-10">
        <div className="mb-7 text-center">
          <Mail size={38} className="mx-auto mb-5 text-[#4285f4]" />
          <h1 className="text-[26px] text-[#202124]">Forgot password?</h1>
          <p className="mt-2 text-sm text-[#5f6368]">
            Enter your account email and we will send you a reset link.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            className="h-12 w-full rounded-md border border-[#dadce0] px-3 text-sm outline-none focus:border-[#1a73e8]"
          />

          {message && (
            <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
              {message}
            </p>
          )}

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
            {busy ? "Sending..." : "Send reset link"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm">
          <Link href="/login" className="font-medium text-[#0b57d0] hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
