const API_URL = import.meta.env.VITE_API_URL ?? "";

export function getToken() {
  return localStorage.getItem("token");
}

export async function api<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers = new Headers(options.headers);
  headers.set("Content-Type", "application/json");

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
    // cadangan: sebagian shared hosting (termasuk InfinityFree) membuang header Authorization
    headers.set("X-Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const text = await response.text();
  let data: any = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    throw new Error(
      data?.message || data?.title || "Terjadi kesalahan pada server."
    );
  }

  return data as T;
}