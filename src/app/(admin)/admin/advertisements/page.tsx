"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { ImageIcon, X } from "lucide-react";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import Pagination from "@/components/page/Pagination";
import { useToast } from "@/components/toast/ToastProvider";
import { advertisementService } from "@/services/advertisementService";
import { uploadService } from "@/services/uploadService";
import { getUserErrorMessage } from "@/utils/userError";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type { AdvertisementBanner, UpdateAdvertisementRequest } from "@/types/advertisement";
import "@/styles/admin/AdminDashboard.css";
import "@/styles/admin/AdminAdvertisements.css";
import "@/styles/admin/AdminAdvertisementsForm.css";

const LIMIT = 20;

type AdFormState = {
  title: string;
  subtitle: string;
  imageUrl: string;
  href: string;
  ctaLabel: string;
  isExternal: boolean;
  sortOrder: string;
};

const defaultFormState: AdFormState = {
  title: "",
  subtitle: "",
  imageUrl: "",
  href: "",
  ctaLabel: "",
  isExternal: false,
  sortOrder: "",
};

export default function AdminAdvertisementsPage() {
  const { showToast } = useToast();

  const [items, setItems] = useState<AdvertisementBanner[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [order, setOrder] = useState<"asc" | "desc">("asc");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<AdFormState>(defaultFormState);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [search, order]);

  const loadItems = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await advertisementService.getAll({
        page,
        limit: LIMIT,
        search: search || undefined,
      });

      let data = res.data;
      if (order === "asc") {
        data = [...data].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
      } else {
        data = [...data].sort((a, b) => (b.sortOrder ?? 0) - (a.sortOrder ?? 0));
      }

      setItems(data);
      setTotal(res.meta.total);
      setTotalPages(Math.max(1, res.meta.totalPages));
    } catch {
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setError("Не удалось загрузить рекламные баннеры.");
    } finally {
      setLoading(false);
    }
  }, [page, search, order]);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  const formTitle = useMemo(
    () => (editingId ? "Редактирование баннера" : "Новый баннер"),
    [editingId],
  );

  const resetForm = () => {
    setEditingId(null);
    setForm(defaultFormState);
    setUploadError(null);
  };

  const handleBannerImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const url = await uploadService.uploadImage("tournaments", file);
      setForm((prev) => ({ ...prev, imageUrl: url }));
    } catch (err) {
      const message = getUserErrorMessage(err, "Не удалось загрузить файл. Проверьте формат и размер.");
      setUploadError(message);
      showToast({ variant: "error", title: "Загрузка баннера", message });
    } finally {
      setUploading(false);
    }
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = form.title.trim();
    const imageUrl = form.imageUrl.trim();
    const href = form.href.trim();

    if (!title) {
      showToast({ variant: "warning", message: "Введите заголовок баннера" });
      return;
    }
    if (!imageUrl) {
      showToast({ variant: "warning", message: "Введите URL изображения" });
      return;
    }
    if (!href) {
      showToast({ variant: "warning", message: "Введите ссылку баннера" });
      return;
    }

    const payload: UpdateAdvertisementRequest = {
      title,
      imageUrl,
      href,
      subtitle: form.subtitle.trim() || undefined,
      ctaLabel: form.ctaLabel.trim() || undefined,
      isExternal: form.isExternal,
      sortOrder: form.sortOrder !== "" ? Number(form.sortOrder) : undefined,
    };

    setSaving(true);
    try {
      if (editingId === null) {
        await advertisementService.create({
          title: payload.title!,
          imageUrl: payload.imageUrl!,
          href: payload.href!,
          subtitle: payload.subtitle,
          ctaLabel: payload.ctaLabel,
          isExternal: payload.isExternal,
          sortOrder: payload.sortOrder,
        });
        showToast({ variant: "success", message: "Баннер добавлен" });
        resetForm();
        setPage(1);
      } else {
        await advertisementService.update(editingId, payload);
        showToast({ variant: "success", message: "Баннер обновлён" });
      }
      await loadItems();
    } catch {
      showToast({ variant: "error", message: "Не удалось сохранить баннер" });
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (item: AdvertisementBanner) => {
    setEditingId(item.id);
    setForm({
      title: item.title,
      subtitle: item.subtitle ?? "",
      imageUrl: item.imageUrl,
      href: item.href,
      ctaLabel: item.ctaLabel ?? "",
      isExternal: item.isExternal ?? false,
      sortOrder: item.sortOrder !== undefined ? String(item.sortOrder) : "",
    });
  };

  const onDelete = async (item: AdvertisementBanner) => {
    if (!window.confirm(`Удалить баннер "${item.title}"?`)) return;
    try {
      await advertisementService.delete(item.id);
      showToast({ variant: "success", message: "Баннер удалён" });
      if (items.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadItems();
      }
    } catch {
      showToast({ variant: "error", message: "Не удалось удалить баннер" });
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__heading">
        <h1 className="admin-dashboard__title">Рекламные баннеры</h1>
        <p className="admin-dashboard__description">
          Управление слайдером рекламных баннеров на главной странице
        </p>
      </div>

      <div className="admin-advertisements__layout">
        {/* ── Form panel ─────────────────────────────────────────────────── */}
        <section className="admin-advertisements__panel">
          <h2 className="admin-advertisements__panel-title">{formTitle}</h2>
          <form className="admin-advertisements__form" onSubmit={onSubmit}>
            <Input
              label="Заголовок"
              value={form.title}
              onChange={(value) => setForm((prev) => ({ ...prev, title: value }))}
              placeholder="Чемпионат России 2026"
              required
            />
            <Input
              label="Подзаголовок"
              value={form.subtitle}
              onChange={(value) => setForm((prev) => ({ ...prev, subtitle: value }))}
              placeholder="Финальный этап"
            />
              <div>
                <span style={{ fontSize: "var(--fs-sm)", color: "var(--color-text)", display: "block", marginBottom: 6 }}>
                  Изображение баннера
                </span>
                <div className="admin-advertisements__photo-upload">
                  <div className="admin-advertisements__photo-preview">
                    {form.imageUrl ? (
                      <Image
                        src={toApiAssetUrl(form.imageUrl)}
                        alt=""
                        className="admin-advertisements__photo-img"
                        width={120}
                        height={68}
                        unoptimized
                      />
                    ) : (
                      <div className="admin-advertisements__photo-placeholder">
                        <ImageIcon size={24} strokeWidth={1.5} />
                        <span>Баннер</span>
                      </div>
                    )}
                  </div>
                  <label className="admin-advertisements__upload-field">
                    {uploading ? "Загрузка..." : form.imageUrl ? "Заменить" : "Выбрать фото"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      disabled={uploading || saving}
                      onChange={(e) => void handleBannerImageUpload(e)}
                    />
                  </label>
                  {form.imageUrl && (
                    <button
                      type="button"
                      className="admin-advertisements__remove-photo"
                      onClick={() => { setForm((prev) => ({ ...prev, imageUrl: "" })); setUploadError(null); }}
                      disabled={uploading || saving}
                      aria-label="Убрать изображение"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                {uploadError && (
                  <p style={{ margin: "4px 0 0", fontSize: "var(--fs-xs)", color: "var(--color-danger, #f87171)" }} role="alert">
                    {uploadError}
                  </p>
                )}
              </div>
            <Input
              label="Ссылка (href)"
              value={form.href}
              onChange={(value) => setForm((prev) => ({ ...prev, href: value }))}
              placeholder="/tournaments/123"
              required
            />
            <Input
              label="Текст кнопки (CTA)"
              value={form.ctaLabel}
              onChange={(value) => setForm((prev) => ({ ...prev, ctaLabel: value }))}
              placeholder="Смотреть"
            />
            <Input
              label="Порядок (sortOrder)"
              type="number"
              value={form.sortOrder}
              onChange={(value) => setForm((prev) => ({ ...prev, sortOrder: value }))}
              placeholder="1"
              min={0}
            />
            <label className="admin-advertisements__checkbox-row">
              <input
                type="checkbox"
                checked={form.isExternal}
                onChange={(e) => setForm((prev) => ({ ...prev, isExternal: e.target.checked }))}
              />
              <span className="admin-advertisements__checkbox-label">
                Внешняя ссылка (открывать в новой вкладке)
              </span>
            </label>

            <div className="admin-advertisements__form-actions">
              <button
                type="submit"
                className="admin-advertisements__btn admin-advertisements__btn--primary"
                  disabled={saving || uploading}
              >
                {saving ? "Сохранение..." : editingId ? "Сохранить" : "Добавить"}
              </button>
              {editingId !== null && (
                <button
                  type="button"
                  className="admin-advertisements__btn"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Отмена
                </button>
              )}
            </div>
          </form>
        </section>

        {/* ── List panel ─────────────────────────────────────────────────── */}
        <section className="admin-advertisements__panel admin-advertisements__panel--grow">
          <div className="admin-advertisements__toolbar">
            <Input
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Поиск по заголовку"
              leadingIcon="search"
            />
            <SelectDropdown
              value={order}
              onChange={(value) => setOrder(value as "asc" | "desc")}
              ariaLabel="Порядок сортировки"
              options={[
                { value: "asc", label: "По возрастанию" },
                { value: "desc", label: "По убыванию" },
              ]}
            />
          </div>

          <div className="admin-advertisements__meta">Всего баннеров: {total}</div>

          {loading && <p className="admin-advertisements__state">Загрузка...</p>}
          {error && (
            <p className="admin-advertisements__state admin-advertisements__state--error">
              {error}
            </p>
          )}
          {!loading && !error && items.length === 0 && (
            <p className="admin-advertisements__state">Список пуст.</p>
          )}

          {!loading && !error && items.length > 0 && (
            <>
              <div className="admin-advertisements__table-wrap">
                <table className="admin-advertisements__table">
                  <thead>
                    <tr>
                      <th>Изображение</th>
                      <th>Заголовок</th>
                      <th>Ссылка</th>
                      <th>Порядок</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td>
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            width={72}
                            height={40}
                            className="admin-advertisements__thumb"
                            unoptimized
                          />
                        </td>
                        <td>
                          <div>{item.title}</div>
                          {item.subtitle && (
                            <div style={{ color: "var(--color-neutral-300)", fontSize: "var(--fs-xs)" }}>
                              {item.subtitle}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className="admin-advertisements__href" title={item.href}>
                            {item.href}
                          </span>
                        </td>
                        <td>{item.sortOrder ?? "—"}</td>
                        <td>
                          <div className="admin-advertisements__row-actions">
                            <button
                              type="button"
                              className="admin-advertisements__btn"
                              onClick={() => onEdit(item)}
                            >
                              Изменить
                            </button>
                            <button
                              type="button"
                              className="admin-advertisements__btn admin-advertisements__btn--danger"
                              onClick={() => onDelete(item)}
                            >
                              Удалить
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Pagination
                page={page}
                totalPages={totalPages}
                onPageChange={setPage}
                ariaLabel="Пагинация баннеров в админке"
              />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
