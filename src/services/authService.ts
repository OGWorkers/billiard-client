import { api } from "@/lib/api";
import { tokenService } from "@/lib/tokenService";
import { LoginRequest, RegisterRequest, User } from "@/types/user";

export const authService = {
  async login(data: LoginRequest): Promise<User> {
    const { data: res } = await api.post("/users/login", data);

    tokenService.set(res.accessToken);

    return res.user;
  },

  async register(data: RegisterRequest): Promise<User> {
    const { data: res } = await api.post("/users/register", data);

    tokenService.set(res.accessToken);

    return res.user;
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