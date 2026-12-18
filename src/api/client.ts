import axios from "axios";

const defaultUrl = "/api";
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const rawApiUrl = (configuredApiUrl || defaultUrl).replace(/\/+$/, "");
const baseURL = rawApiUrl.endsWith("/api") ? rawApiUrl : `${rawApiUrl}/api`;

export const apiClient = axios.create({
    baseURL,
    timeout: 10000,
});

export function resolveAssetUrl(url?: string | null): string {
    if (!url) return "";

    if (/^https?:\/\//i.test(url)) {
        const parsedUrl = new URL(url);
        const isLocalHost = ["localhost", "127.0.0.1"].includes(parsedUrl.hostname);
        const isRemoteFrontend = !["localhost", "127.0.0.1"].includes(window.location.hostname);

        if (isLocalHost && isRemoteFrontend) {
            return `${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
        }

        return url;
    }

    if (url.startsWith("/") && configuredApiUrl && /^https?:\/\//i.test(configuredApiUrl)) {
        return new URL(url, configuredApiUrl).toString();
    }

    return url;
}
