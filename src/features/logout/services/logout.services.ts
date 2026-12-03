import { authService } from "../../login/services/auth.service";

/**
 * Backend memakai JWT stateless (belum ada endpoint logout), jadi logout
 * cukup membersihkan sesi lokal pengguna.
 */
export async function logoutUser(): Promise<void> {
  authService.logout();
}
