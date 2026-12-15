import { API_BASE_URL } from "../lib/api";

export default function GoogleOAuthButton() {
  return (
    <a
      className="block w-full rounded-xl border border-[#1A1A1A]/15 bg-white px-5 py-3.5 text-center text-sm font-semibold transition hover:border-[#1A1A1A]/30 hover:bg-[#FFFFEB]"
      href={`${API_BASE_URL}/api/auth/google`}
    >
      Continue with Google
    </a>
  );
}
