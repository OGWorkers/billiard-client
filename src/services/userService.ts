  import { api } from "@/lib/api";
  import type { JuridicalSearchUser } from "@/types/managerInvitation";
  import {
    JuridicalApplicationRequest,
    User,
    UserMeSettings,
    UserPrivacyPatchRequest,
    UserUpdateRequest,
  } from "@/types/user";


  const API_URL = "/api/users"; 

function toRfc3339BirthDate(birthDate?: string): string | undefined {
  const value = birthDate?.trim();
  if (!value) return undefined;

  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return `${value}T00:00:00Z`;
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return parsed.toISOString();
}


  class UserService {
    /**
     * Поиск кандидатов в руководители (только юрлица). Требует JWT.
     * Пустой запрос — пустой массив (не вызывайте с пустой строкой).
     */
    async searchJuridical(q: string): Promise<JuridicalSearchUser[]> {
      const trimmed = q.trim();
      if (!trimmed) return [];
      const { data } = await api.get<JuridicalSearchUser[]>(`/users/search/juridical`, {
        params: { q: trimmed },
      });
      return Array.isArray(data) ? data : [];
    }

    async getByType(type: "physical" | "juridical") {
      const res = await fetch(
        `${API_URL}/users?type=${type}`
      );

      if (!res.ok) throw new Error("Ошибка загрузки");

      return res.json();
    }

    async getAll(): Promise<User[]> {
      const res = await fetch(`${API_URL}`);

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

    async getMeSettings(): Promise<UserMeSettings> {
      const { data } = await api.get<UserMeSettings>(`/users/me/settings`);
      return data;
    }

    async patchMeSettings(payload: UserPrivacyPatchRequest): Promise<UserMeSettings> {
      const { data } = await api.patch<UserMeSettings>(`/users/me/settings`, payload);
      return data;
    }

    async updateMe(requestData: UserUpdateRequest): Promise<User> {
      const { photoUrl, ...rest } = requestData;
      const trimmedPhoto = photoUrl?.trim();

      const payload: UserUpdateRequest = {
        ...rest,
        birthDate: toRfc3339BirthDate(requestData.birthDate),
        ...(trimmedPhoto ? { photoUrl: trimmedPhoto } : {}),
      };

      const { data } = await api.patch<User>(`/users/me`, payload);
      return data;
    }

    async submitJuridicalApplication(
      body: JuridicalApplicationRequest,
    ): Promise<void> {
      await api.post("/users/me/application", body);
    }
  }

  export const userService = new UserService();