import { LoginRequest, LoginResponse, RegisterRequest, User } from "@/types/user";

const API_URL = "/api/users";

class UserService {
  async getAll(): Promise<User[]> {
    const res = await fetch(`${API_URL}/top`);

    if (!res.ok) {
      throw new Error("Не удалось загрузить игроков");
    }

    return res.json();
  }

  async getById(id: number): Promise<User | null> {
    const res = await fetch(`${API_URL}/${id}`);

    if (res.status === 404) {
      return null;
    }

    if (!res.ok) {
      throw new Error("Не удалось загрузить игрока");
    }

    return res.json();
  }
}

export const userService = new UserService();