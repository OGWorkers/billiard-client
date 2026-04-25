import { api } from "@/lib/api";
import { tokenService } from "@/lib/tokenService";
import { ChangePasswordRequest, LoginRequest, RegisterJuridicalRequest, RegisterRequest, User } from "@/types/user";

function toRfc3339BirthDate(birthDate?: string): string | undefined {
  const value = birthDate?.trim();
  if (!value) return undefined;

  // HTML date input returns YYYY-MM-DD; backend expects RFC3339 for time.Time.
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T00:00:00Z`;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toISOString();
}

export const authService = {
  async login(data: LoginRequest): Promise<User> {
    const { data: res } = await api.post("/auth/login", data);

    tokenService.set(res.accessToken);

    return res.user;
  },

  async register(data: RegisterRequest): Promise<User> {
    const payload: RegisterRequest = {
      ...data,
      birthDate: toRfc3339BirthDate(data.birthDate),
    };

    const { data: res } = await api.post("/auth/register", payload);

    tokenService.set(res.accessToken);

    return res.user;
  },

  async registerJuridical(data: RegisterJuridicalRequest): Promise<User> {
    const payload: RegisterJuridicalRequest = {
      ...data,
    };

    const { data: res } = await api.post("/auth/register", payload);

    return res.user;
  },

  async changePass(data: ChangePasswordRequest): Promise<any> {
    const { data: res } = await api.patch("/auth/password", data);
    return res;
  },

  async me(): Promise<User> {
    const { data } = await api.get("/users/me");
    return data;
  },

  logout() {
    tokenService.clear();
    api.post("/auth/logout");
  },
};