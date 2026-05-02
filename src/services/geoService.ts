import { api } from "@/lib/api";
import type { Country } from "@/types/geo";

class GeoService {
    async getCountries(): Promise<Country[]> {
        const { data } = await api.get("/geo/countries")
        return data;
    }
    
    async getCities(countryCode: string): Promise<string[]> {
        const { data } = await api.get(`/geo/cities?country=${countryCode}`);
        return data;
    }
}

export const geoService = new GeoService();