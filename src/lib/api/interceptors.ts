import { api } from "../api";
import { tokenService } from "../tokenService";

let isSetup = false;

export function setupInterceptors() {
    console.log("SETUPING")
    console.log("TOKEN IN INTERCEPTOR:", tokenService.get());
    if (isSetup) return;
    isSetup = true;

    api.interceptors.request.use((config) => {
        const token = tokenService.get();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    });
}