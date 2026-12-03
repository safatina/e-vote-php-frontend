import { api } from "../../../utils/api";

export interface AuthResponse {
  token: string;
  userId: number;
  name: string;
  email: string;
  role: string;
  avatarUrl?: string | null;
}

interface UpdateProfilePayload {
  name: string;
  avatarUrl?: string | null;
  currentPassword?: string;
  newPassword?: string;
}

export const authService = {
  async login(email: string, password: string) {
    const result = await api<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result));

    return result;
  },

  async register(email: string, password: string, name?: string) {
    const result = await api<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    });

    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result));

    return result;
  },

  async updateProfile(payload: UpdateProfilePayload) {
    const result = await api<AuthResponse>("/api/auth/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });

    localStorage.setItem("token", result.token);
    localStorage.setItem("user", JSON.stringify(result));

    return result;
  },

  logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  },
};