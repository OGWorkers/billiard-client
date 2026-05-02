import { api } from "@/lib/api";
import axios from "axios";

export type UploadCategory = "announcements" | "users" | "clubs" | "tournaments";

type UploadResponse = {
  url: string;
};

function isDataUrl(value: string): boolean {
  return value.startsWith("data:");
}

async function dataUrlToFile(dataUrl: string, index: number): Promise<File> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  const ext = blob.type.split("/")[1] || "jpg";
  return new File([blob], `upload-${Date.now()}-${index}.${ext}`, {
    type: blob.type || "image/jpeg",
  });
}

class UploadService {
  async uploadImage(category: UploadCategory, file: File): Promise<string> {
    const formData = new FormData();
    formData.append("file", file);

    let data: UploadResponse;

    try {
      const response = await api.post<UploadResponse>(
        `/uploads/${category}/images`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      data = response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new Error(
          `Бэкенд не поддерживает маршрут загрузки /api/uploads/${category}/images. Проверьте, что upload endpoint поднят и доступен.`,
        );
      }

      throw error;
    }

    if (!data?.url) {
      throw new Error("Upload endpoint returned empty url");
    }

    return data.url;
  }

  async resolveImageSourcesToUrls(
    category: UploadCategory,
    sources: string[],
  ): Promise<string[]> {
    const normalized = sources
      .map((value) => value.trim())
      .filter((value) => value.length > 0);

    const uploaded = await Promise.all(
      normalized.map(async (source, index) => {
        if (!isDataUrl(source)) {
          return source;
        }

        const file = await dataUrlToFile(source, index);
        return this.uploadImage(category, file);
      }),
    );

    return uploaded;
  }
}

export const uploadService = new UploadService();