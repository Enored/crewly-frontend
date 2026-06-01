export type ApiLoginUser = {
  id: string;
  organization_id: string;
  username: string;
  email: string;
  status: string;
  created_at: string;
  updated_at: string;
};

export type ApiLoginResponse = {
  access_token: string;
  token_type: string;
  user: ApiLoginUser;
};

function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined;
  if (!raw?.trim()) {
    throw new Error('VITE_API_BASE_URL is not set');
  }
  return raw.replace(/\/+$/, '');
}

function formatLoginErrorDetail(detail: unknown): string {
  if (typeof detail === 'string') return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((item) =>
        typeof item === 'object' && item !== null && 'msg' in item
          ? String((item as { msg: unknown }).msg)
          : JSON.stringify(item),
      )
      .filter(Boolean)
      .join(', ');
  }
  if (detail && typeof detail === 'object') {
    return JSON.stringify(detail);
  }
  return 'Sign in failed';
}

export async function loginWithBackendApi(
  username: string,
  password: string,
): Promise<ApiLoginResponse> {
  const base = getApiBaseUrl();
  const res = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ username, password }),
  });

  if (!res.ok) {
    let message = `Sign in failed (${res.status})`;
    try {
      const body = (await res.json()) as { detail?: unknown };
      if (body.detail !== undefined) {
        message = formatLoginErrorDetail(body.detail);
      }
    } catch {
      // ignore parse errors
    }
    throw new Error(message);
  }

  return (await res.json()) as ApiLoginResponse;
}

export async function logoutWithBackendApi(accessToken: string): Promise<void> {
  const base = getApiBaseUrl();
  await fetch(`${base}/auth/logout`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
