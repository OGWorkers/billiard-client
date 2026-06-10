"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ImageIcon, X } from "lucide-react";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { uploadService, type UploadCategory } from "@/services/uploadService";
import { toApiAssetUrl } from "@/lib/apiAsset";
import "@/styles/forms/TournamentCoverFormField.css";
import "@/components/tournament/tournamentCover.css";

const ACCEPT_IMAGES = "image/jpeg,image/png,image/webp,image/gif";

const DEFAULT_LABEL = "Обложка турнира";
const DEFAULT_HINT =
  "JPEG, PNG, WebP или GIF. После выбора файла изображение будет автоматически загружено и установлено в качестве обложки турнира.";

type Props = {
  coverUrl: string;
  onChange: (nextUrl: string) => void;
  disabled?: boolean;
  onUploadingChange?: (uploading: boolean) => void;
  label?: string;
  hint?: string | null;
  placeholderText?: string;
  alt?: string;
  uploadCategory?: UploadCategory;
  labelVariant?: "default" | "plain";
  className?: string;
};

export default function TournamentCoverFormField({
  coverUrl,
  onChange,
  disabled = false,
  onUploadingChange,
  label = DEFAULT_LABEL,
  hint = DEFAULT_HINT,
  placeholderText = DEFAULT_LABEL,
  alt = DEFAULT_LABEL,
  uploadCategory = "tournaments",
  labelVariant = "default",
  className = "",
}: Props) {
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const trimmed = coverUrl.trim();
  const previewSrc = toApiAssetUrl(trimmed);
  const showPreviewImage = trimmed.length > 0;

  useEffect(() => {
    if (!trimmed) {
      setSelectedFileName(null);
      return;
    }
    const name = trimmed.split(/[/\\]/).pop();
    setSelectedFileName(name || null);
  }, [trimmed]);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file || disabled) return;

    setSelectedFileName(file.name);
    setLocalError(null);
    setUploading(true);
    onUploadingChange?.(true);
    try {
      const url = await uploadService.uploadImage(uploadCategory, file);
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
      event.target.value = "";
      setUploading(false);
      onUploadingChange?.(false);
    }
  };

  const handleClear = () => {
    if (disabled || uploading) return;
    setLocalError(null);
    setSelectedFileName(null);
    onChange("");
  };

  const labelClassName =
    labelVariant === "plain"
      ? "tournament-cover-form__label tournament-cover-form__label--plain"
      : "tournament-cover-form__label";

  return (
    <div
      className={`tournament-cover-form__field tournament-cover-form__field--full tournament-create-form__field tournament-create-form__field--full ${className}`.trim()}
    >
      <span className={labelClassName}>{label}</span>
      <div className="tournament-cover-form__photo-upload">
        <div className="tournament-cover-form__photo-preview">
          {showPreviewImage ? (
            <Image
              src={previewSrc}
              alt={alt}
              width={100}
              height={100}
              className="tournament-cover-form__photo-img"
              unoptimized
            />
          ) : (
            <div className="tournament-cover-form__photo-placeholder">
              <ImageIcon size={24} strokeWidth={1.5} />
              <span>{placeholderText}</span>
            </div>
          )}
        </div>
        <div className="tournament-cover-form__upload-controls">
          <div className="tournament-cover-form__upload-field">
            <span className="tournament-cover-form__upload-field-title">
              {uploading
                ? "Загрузка..."
                : showPreviewImage
                  ? "Заменить фото"
                  : "Выбрать фото"}
            </span>
            <div className="tournament-cover-form__file-row">
              <label className="tournament-cover-form__file-input-label">
                <input
                  type="file"
                  accept={ACCEPT_IMAGES}
                  disabled={disabled || uploading}
                  onChange={(e) => void handleFileChange(e)}
                />
              </label>
              {showPreviewImage ? (
                <button
                  type="button"
                  className="tournament-cover-form__remove-photo"
                  onClick={handleClear}
                  disabled={disabled || uploading}
                  aria-label="Убрать изображение"
                >
                  <X size={16} />
                </button>
              ) : null}
            </div>
            <span className="tournament-cover-form__file-name">
              {uploading
                ? "Загрузка файла..."
                : selectedFileName || "Файл не выбран"}
            </span>
          </div>
        </div>
      </div>
      {hint ? <p className="tournament-cover-form__hint">{hint}</p> : null}
      {localError ? (
        <p className="tournament-cover-form__error" role="alert">
          {localError}
        </p>
      ) : null}
    </div>
  );
}
