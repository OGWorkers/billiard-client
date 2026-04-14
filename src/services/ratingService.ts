import { LoginRequest, LoginResponse, RegisterRequest, User } from "@/types/user";

const API_URL = "/api/";

class RatingService {
  async getTop(): Promise<User[]> {
    const categoryId = 0;

    const res = await fetch(`${API_URL}ratings/top?categoryId=${categoryId}`);

    if (!res.ok) {
      throw new Error("Не удалось загрузить игроков");
    }

    return res.json();
  }
}

export const ratingService = new RatingService();