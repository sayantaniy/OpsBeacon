'use client';

import { API_BASE_URL } from '../lib/api';

export default function GoogleOAuthButton() {
  return (
    <a
      className="block w-full rounded-full border-2 border-[#091316] bg-white px-5 py-3 text-center font-black uppercase"
      href={`${API_BASE_URL}/api/auth/google`}
      onClick={() => sessionStorage.removeItem('opsbeacon.accessToken')}
    >
      Continue with Google
    </a>
  );
}
