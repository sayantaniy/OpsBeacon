import { API_BASE_URL } from '../lib/api';

export default function GitHubOAuthButton() {
  return (
    <a
      className="block w-full rounded-full border-2 border-[#091316] bg-white px-5 py-3 text-center font-black uppercase"
      href={`${API_BASE_URL}/api/auth/github`}
    >
      Continue with GitHub
    </a>
  );
}
