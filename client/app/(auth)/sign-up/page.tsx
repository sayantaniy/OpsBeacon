"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import GitHubOAuthButton from "../../../components/GitHubOAuthButton";
import GoogleOAuthButton from "../../../components/GoogleOAuthButton";
import { apiRequest } from "../../../lib/api";

interface RegisterResponse {
  service: boolean;
  message: string;
}

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await apiRequest<RegisterResponse>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      router.push("/sign-in?registered=1");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Unable to create account.");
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
        <h1 className="mb-6 text-3xl font-black uppercase tracking-tight">Create account</h1>
        <div className="space-y-3">
          <GoogleOAuthButton />
          <GitHubOAuthButton />
        </div>
        <p className="my-4 text-center text-xs font-bold uppercase tracking-widest">
          or sign up with email
        </p>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <label className="block text-sm font-bold">
            Name
            <input
              autoComplete="name"
              className="mt-1 w-full rounded-xl border-2 border-[#091316] px-3 py-2 font-normal"
              maxLength={80}
              minLength={2}
              onChange={(event) => setName(event.target.value)}
              required
              value={name}
            />
          </label>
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
              autoComplete="new-password"
              className="mt-1 w-full rounded-xl border-2 border-[#091316] px-3 py-2 font-normal"
              maxLength={72}
              minLength={8}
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
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
        </form>
        <p className="mt-5 text-sm">
          Already registered?{" "}
          <Link className="font-bold underline" href="/sign-in">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
