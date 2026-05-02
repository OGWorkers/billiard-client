import { api } from "@/lib/api";
import type {
  CreateSponsorRequest,
  GetSponsorsParams,
  PaginatedResponse,
  Sponsor,
  UpdateSponsorRequest,
} from "@/types/sponsor";

class SponsorService {
  async getAll(params: GetSponsorsParams): Promise<PaginatedResponse<Sponsor>> {
    const queryParams = new URLSearchParams();
    queryParams.append("page", String(params.page));
    queryParams.append("limit", String(params.limit));

    if (params.search?.trim()) queryParams.append("search", params.search.trim());
    if (params.currency) queryParams.append("currency", params.currency);
    if (params.tier) queryParams.append("tier", params.tier);
    if (params.sort) queryParams.append("sort", params.sort);
    if (params.order) queryParams.append("order", params.order.toLowerCase());

    const { data } = await api.get<PaginatedResponse<Sponsor>>(
      `/sponsors?${queryParams.toString()}`,
    );
    return data;
  }

  async getById(id: number): Promise<Sponsor> {
    const { data } = await api.get<Sponsor>(`/sponsors/${id}`);
    return data;
  }

  async getHomePage(limit = 10): Promise<Sponsor[]> {
    const res = await this.getAll({ page: 1, limit, sort: "createdAt", order: "desc" });
    return res.data;
  }

  async getFeatured(limit = 20): Promise<Sponsor[]> {
    const res = await this.getAll({ page: 1, limit, tier: "featured", sort: "amount", order: "desc" });
    return res.data;
  }

  async create(req: CreateSponsorRequest): Promise<Sponsor> {
    const { data } = await api.post<Sponsor>("/admin/sponsors", req);
    return data;
  }

  async update(id: number, req: UpdateSponsorRequest): Promise<Sponsor> {
    const { data } = await api.patch<Sponsor>(`/admin/sponsors/${id}`, req);
    return data;
  }

  async delete(id: number): Promise<void> {
    await api.delete(`/admin/sponsors/${id}`);
  }
}

export const sponsorService = new SponsorService();
