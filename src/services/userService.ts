import { LoginRequest, RegisterRequest, User } from "@/types/user";

const API_URL = "/api/users";

class UserService {
  async register(data: RegisterRequest): Promise<User> {
    const res = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Register failed");
    }

    return res.json();
  }

  async login(data: LoginRequest): Promise<User> {
    const res = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || "Login failed");
    }

    return res.json();
  }

  async getAll(): Promise<User[]> {
    const res = await fetch("api/players", {
      method: "GET",
    });
    const data = await res.json();
    return data;
  }
}

export const userService = new UserService();