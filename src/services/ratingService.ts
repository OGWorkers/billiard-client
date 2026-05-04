import { User } from "@/types/user";

const API_URL = "/api/ratings";

export type RatingTopPageParams = {
  categoryId?: number;
  limit?: number;
  offset?: number;
  query?: string;
};

export type RatingTopPageResult = {
  players: User[];
  totalCount: number;
  limit: number;
  offset: number;
};

class RatingService {
  async getTopPage(params: RatingTopPageParams = {}): Promise<RatingTopPageResult> {
    const categoryId = params.categoryId ?? 1;
    const limit = params.limit ?? 40;
    const offset = params.offset ?? 0;

    const queryParams = new URLSearchParams({
      categoryId: String(categoryId),
      limit: String(limit),
      offset: String(offset),
    });

    const trimmedQuery = params.query?.trim();
    if (trimmedQuery) {
      queryParams.set("query", trimmedQuery);
    }

    const res = await fetch(`${API_URL}/top?${queryParams.toString()}`);

    if (!res.ok) {
      throw new Error("Не удалось загрузить игроков");
    }

    const players = (await res.json()) as User[];
    const totalCount = Number(res.headers.get("x-total-count")) || players.length;
    const serverLimit = Number(res.headers.get("x-limit")) || limit;
    const serverOffset = Number(res.headers.get("x-offset")) || offset;

    return {
      players,
      totalCount,
      limit: serverLimit,
      offset: serverOffset,
    };
  }

  async getTop(categoryId: number = 1): Promise<User[]> {
    const { players } = await this.getTopPage({ categoryId });
    return players;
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