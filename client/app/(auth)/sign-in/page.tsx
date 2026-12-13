"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import GitHubOAuthButton from "../../../components/GitHubOAuthButton";
import GoogleOAuthButton from "../../../components/GoogleOAuthButton";
import { apiRequest } from "../../../lib/api";

interface LoginResponse {
  success: boolean;
  data: { accessToken: string };
}

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      const response = await apiRequest<LoginResponse>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      sessionStorage.setItem("opsbeacon.accessToken", response.data.accessToken);
      router.push("/repositories");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to sign in.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#F4F7F6] px-4 py-16 text-[#091316]">
      <section className="mx-auto max-w-md rounded-3xl border-2 border-[#091316] bg-white p-8 shadow-[8px_8px_0px_#091316]">
        <p className="mb-2 font-mono text-xs font-black uppercase tracking-widest text-[#0D9488]">
          Ops Beacon
        </p>
        <h1 className="mb-6 text-3xl font-black uppercase tracking-tight">Sign in</h1>
        <div className="space-y-3">
          <GoogleOAuthButton />
          <GitHubOAuthButton />
        </div>
        <p className="my-4 text-center text-xs font-bold uppercase tracking-widest">
          or sign in with email
        </p>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-bold">
            Email
            <input
              autoComplete="email"
              className="mt-1 w-full rounded-xl border-2 border-[#091316] px-3 py-2 font-normal"
              onChange={(event) => setEmail(event.target.value)}
              required
              type="email"
              value={email}
            />
          </label>
          <label className="block text-sm font-bold">
            Password
            <input
              autoComplete="current-password"
              className="mt-1 w-full rounded-xl border-2 border-[#091316] px-3 py-2 font-normal"
              onChange={(event) => setPassword(event.target.value)}
              required
              type="password"
              value={password}
            />
          </label>
          {error && (
            <p role="alert" className="text-sm font-semibold text-red-700">
              {error}
            </p>
          )}
          <button
            className="w-full rounded-full border-2 border-[#091316] bg-[#00D084] px-5 py-3 font-black uppercase disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>
        <p className="mt-5 text-sm">
          New to Ops Beacon?{" "}
          <Link className="font-bold underline" href="/sign-up">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
