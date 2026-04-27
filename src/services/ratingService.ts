import { LoginRequest, LoginResponse, RegisterRequest, User } from "@/types/user";

const API_URL = "/api/ratings";

class RatingService {
  async getTop(categoryId: number = 1): Promise<User[]> {
    const res = await fetch(`${API_URL}/top?categoryId=${categoryId}`);

    if (!res.ok) {
      throw new Error("Не удалось загрузить игроков");
    }

    return res.json();
  }

  async getTopRatedPlayers(categoryId: number = 1, limit: number = 5) {
    const params = new URLSearchParams({
      categoryId: String(categoryId),
      sortBy: "rating",
      order: "desc",
      limit: String(limit),
    });

    const res = await fetch(`${API_URL}/top?${params.toString()}`, {
      method: "GET",
    });

    if (!res.ok) {
      throw new Error("Не удалось загрузить топ игроков");
    }

    return res.json();
  }

}

export const ratingService = new RatingService();