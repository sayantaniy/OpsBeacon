"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Radar } from "lucide-react";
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
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FFFFEB] px-4 py-12 text-[#1A1A1A] sm:px-6">
      <div className="pointer-events-none absolute -right-36 -top-32 size-[440px] rounded-full bg-[#F0D7FF]/65 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 -left-36 size-[480px] rounded-full bg-[#E4E4D0]/70 blur-3xl" />
      <div className="relative w-full max-w-[480px]">
        <Link
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#1A1A1A]/60 transition hover:text-[#1A1A1A]"
          href="/"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to OpsBeacon
        </Link>
        <section className="rounded-[30px] border border-[#1A1A1A]/10 bg-white/75 p-6 shadow-[0_24px_70px_rgba(26,26,26,0.10)] backdrop-blur-xl sm:p-9">
          <div className="mb-7 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-[#1A1A1A] text-[#F0D7FF]">
              <Radar aria-hidden="true" className="size-5" />
            </span>
            <span className="text-sm font-semibold tracking-[-0.05em]">opsbeacon</span>
          </div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.17em] text-[#034F46]">
            Get started
          </p>
          <h1 className="font-editorial text-5xl leading-none tracking-[-0.04em] sm:text-6xl">
            Create account
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#1A1A1A]/60">
            Set up your workspace to explore your repositories.
          </p>
          <div className="mt-7 space-y-3">
            <GoogleOAuthButton />
            <GitHubOAuthButton />
          </div>
          <div className="my-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#1A1A1A]/45">
            <span className="h-px flex-1 bg-[#1A1A1A]/10" />
            or use email
            <span className="h-px flex-1 bg-[#1A1A1A]/10" />
          </div>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium">
              Name
              <input
                autoComplete="name"
                className="mt-1.5 w-full rounded-xl border border-[#1A1A1A]/15 bg-[#FFFFEB]/70 px-4 py-3 text-sm outline-none transition placeholder:text-[#1A1A1A]/40 focus:border-[#034F46] focus:ring-2 focus:ring-[#034F46]/10"
                maxLength={80}
                minLength={2}
                onChange={(event) => setName(event.target.value)}
                required
                value={name}
              />
            </label>
            <label className="block text-sm font-medium">
              Email
              <input
                autoComplete="email"
                className="mt-1.5 w-full rounded-xl border border-[#1A1A1A]/15 bg-[#FFFFEB]/70 px-4 py-3 text-sm outline-none transition placeholder:text-[#1A1A1A]/40 focus:border-[#034F46] focus:ring-2 focus:ring-[#034F46]/10"
                onChange={(event) => setEmail(event.target.value)}
                required
                type="email"
                value={email}
              />
            </label>
            <label className="block text-sm font-medium">
              Password
              <input
                autoComplete="new-password"
                className="mt-1.5 w-full rounded-xl border border-[#1A1A1A]/15 bg-[#FFFFEB]/70 px-4 py-3 text-sm outline-none transition placeholder:text-[#1A1A1A]/40 focus:border-[#034F46] focus:ring-2 focus:ring-[#034F46]/10"
                maxLength={72}
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-900/10 bg-red-50 px-4 py-3 text-sm font-medium text-red-800"
              >
                {error}
              </p>
            )}
            <button
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#1A1A1A] bg-[#F0D7FF] px-5 py-3.5 text-sm font-semibold transition hover:bg-[#e8c5ff] disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Creating account…" : "Create account"}
              {!isSubmitting && <ArrowRight aria-hidden="true" className="size-4" />}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-[#1A1A1A]/60">
            Already registered?{" "}
            <Link className="font-semibold text-[#034F46] underline underline-offset-4" href="/sign-in">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
