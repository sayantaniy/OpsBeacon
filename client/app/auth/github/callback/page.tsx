"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../../../../lib/api";

interface GitHubAuthResponse {
  data: { accessToken: string };
}

export default function GitHubCallbackPage() {
  const router = useRouter();
  const callbackStarted = useRef(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (callbackStarted.current) return;
    callbackStarted.current = true;

    const callbackParams = new URLSearchParams();
    const searchParams = new URLSearchParams(window.location.search);
    for (const key of ["code", "state", "error"]) {
      const value = searchParams.get(key);
      if (value) callbackParams.set(key, value);
    }

    async function completeSignIn() {
      try {
        const response = await apiRequest<GitHubAuthResponse>(
          `/api/auth/github/callback?${callbackParams.toString()}`,
          { credentials: "include" },
        );

        if (!response.data?.accessToken) {
          throw new Error("GitHub sign-in did not return an access token.");
        }

        sessionStorage.setItem("opsbeacon.accessToken", response.data.accessToken);
        router.replace("/repositories");
      } catch (requestError) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Unable to complete GitHub sign-in.",
        );
      }
    }

    void completeSignIn();
  }, [router]);

  return (
    <main className="min-h-screen bg-[#F4F7F6] px-4 py-16 text-[#091316]">
      <section className="mx-auto max-w-md rounded-3xl border-2 border-[#091316] bg-white p-8 shadow-[8px_8px_0px_#091316]">
        <p className="mb-2 font-mono text-xs font-black uppercase tracking-widest text-[#0D9488]">
          Ops Beacon
        </p>
        <h1 className="mb-4 text-3xl font-black uppercase tracking-tight">GitHub sign-in</h1>
        {error ? (
          <>
            <p role="alert" className="mb-5 text-sm font-semibold text-red-700">
              {error}
            </p>
            <Link className="font-bold underline" href="/sign-in">
              Return to sign in
            </Link>
          </>
        ) : (
          <p role="status">Completing sign-in…</p>
        )}
      </section>
    </main>
  );
}
