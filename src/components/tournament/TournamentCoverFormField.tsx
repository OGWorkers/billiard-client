"use client";

import Image from "next/image";
import { useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { uploadService } from "@/services/uploadService";
import { toApiAssetUrl } from "@/lib/apiAsset";
import "@/styles/forms/TournamentCoverFormField.css";
import "@/components/tournament/tournamentCover.css";
import SecondaryIconButton from "../button/SecondaryIconButton";

const ACCEPT_IMAGES = "image/jpeg,image/png,image/webp,image/gif";

type Props = {
  coverUrl: string;
  onChange: (nextUrl: string) => void;
  disabled?: boolean;
  onUploadingChange?: (uploading: boolean) => void;
};

export default function TournamentCoverFormField({
  coverUrl,
  onChange,
  disabled = false,
  onUploadingChange,
}: Props) {
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const trimmed = coverUrl.trim();
  const previewSrc = toApiAssetUrl(trimmed);
  const showPreviewImage = trimmed.length > 0;

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || disabled) return;

    setLocalError(null);
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadService.uploadImage("tournaments", file);
      onChange(url);
    } catch (err) {
      const message = getUserErrorMessage(
        err,
        "Не удалось загрузить файл. Проверьте формат и размер.",
      );
      setLocalError(message);
      showToast({
        variant: "error",
        title: "Загрузка обложки",
        message,
      });
    } finally {
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  const handleClear = () => {
    if (disabled || uploading) return;
    setLocalError(null);
    onChange("");
  };

  return (
    <div className="tournament-cover-form__field tournament-cover-form__field--full tournament-create-form__field tournament-create-form__field--full">
      <span className="tournament-cover-form__label">Обложка турнира</span>
      <div className="tournament-cover-form__photo-upload">
        <div className="tournament-cover-form__photo-preview">
          {showPreviewImage ? (
            <Image
              src={previewSrc}
              alt="Обложка турнира"
              fill
              sizes="(max-width: 761px) 150px, 100px"
              className="tournament-cover-form__photo-img"
            />
          ) : (
            <div className="tournament-cover-form__photo-placeholder">
              <ImageIcon size={24} strokeWidth={1.5} />
              <span>Обложка турнира</span>
            </div>
          )}
        </div>
        <div className="tournament-cover-form__upload-controls">
          <label className="tournament-cover-form__upload-field">
            {uploading
              ? "Загрузка..."
              : showPreviewImage
                ? "Заменить фото"
                : "Выбрать фото"}
            <input
              type="file"
              accept={ACCEPT_IMAGES}
              disabled={disabled || uploading}
              onChange={(e) => void handleFileChange(e)}
            />
          </label>
          {showPreviewImage ? (
            <SecondaryIconButton
              icon={X}
              onClick={handleClear}
              disabled={disabled || uploading}
              aria-label="Убрать обложку"
              text="Убрать обложку"
              className="tournament-cover-form__remove-photo"
            />
          ) : null}
        </div>
      </div>
      <p className="tournament-cover-form__hint">
        JPEG, PNG, WebP или GIF. После выбора файла изображение будет
        автоматически загружено и установлено в качестве обложки турнира.
      </p>
      {localError ? (
        <p className="tournament-cover-form__error" role="alert">
          {localError}
        </p>
      ) : null}
    </div>
  );
}
