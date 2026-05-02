"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import Pagination from "@/components/page/Pagination";
import { useToast } from "@/components/toast/ToastProvider";
import { sponsorService } from "@/services/sponsorService";
import type {
  SortOrder,
  Sponsor,
  SponsorCurrency,
  SponsorSortField,
  SponsorTier,
  UpdateSponsorRequest,
} from "@/types/sponsor";
import "@/styles/admin/AdminDashboard.css";
import "@/styles/admin/AdminSponsors.css";

const LIMIT = 20;

type SponsorFormState = {
  name: string;
  amount: string;
  currency: SponsorCurrency;
  tier: SponsorTier;
};

const defaultFormState: SponsorFormState = {
  name: "",
  amount: "",
  currency: "RUB",
  tier: "regular",
};

function formatAmount(value: number, currency: SponsorCurrency) {
  const locale = currency === "KZT" ? "kk-KZ" : "ru-RU";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDateIso(iso: string) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export default function AdminSponsorsPage() {
  const { showToast } = useToast();

  const [items, setItems] = useState<Sponsor[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [currencyFilter, setCurrencyFilter] = useState<"all" | SponsorCurrency>("all");
  const [tierFilter, setTierFilter] = useState<"all" | SponsorTier>("all");
  const [sort, setSort] = useState<SponsorSortField>("createdAt");
  const [order, setOrder] = useState<SortOrder>("desc");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<SponsorFormState>(defaultFormState);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [search, currencyFilter, tierFilter, sort, order]);

  const loadSponsors = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await sponsorService.getAll({
        page,
        limit: LIMIT,
        search: search || undefined,
        currency: currencyFilter === "all" ? undefined : currencyFilter,
        tier: tierFilter === "all" ? undefined : tierFilter,
        sort,
        order,
      });

      setItems(res.data);
      setTotal(res.meta.total);
      setTotalPages(Math.max(1, res.meta.totalPages));
    } catch {
      setItems([]);
      setTotal(0);
      setTotalPages(1);
      setError("Не удалось загрузить спонсоров.");
    } finally {
      setLoading(false);
    }
  }, [currencyFilter, tierFilter, order, page, search, sort]);

  useEffect(() => {
    void loadSponsors();
  }, [loadSponsors]);

  const formTitle = useMemo(
    () => (editingId ? "Редактирование спонсора" : "Новый спонсор"),
    [editingId],
  );

  const resetForm = () => {
    setEditingId(null);
    setForm(defaultFormState);
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const name = form.name.trim();
    const amount = Number(form.amount);

    if (!name) {
      showToast({ variant: "warning", message: "Введите имя спонсора" });
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      showToast({ variant: "warning", message: "Сумма должна быть больше 0" });
      return;
    }

    setSaving(true);
    try {
      if (editingId === null) {
        await sponsorService.create({ name, amount, currency: form.currency, tier: form.tier });
        showToast({ variant: "success", message: "Спонсор добавлен" });
        resetForm();
        setPage(1);
      } else {
        const payload: UpdateSponsorRequest = { name, amount, currency: form.currency, tier: form.tier };
        await sponsorService.update(editingId, payload);
        showToast({ variant: "success", message: "Спонсор обновлен" });
      }

      await loadSponsors();
    } catch {
      showToast({ variant: "error", message: "Не удалось сохранить спонсора" });
    } finally {
      setSaving(false);
    }
  };

  const onEdit = (item: Sponsor) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      amount: String(item.amount),
      currency: item.currency,
      tier: item.tier,
    });
  };

  const onDelete = async (item: Sponsor) => {
    if (!window.confirm(`Удалить спонсора \"${item.name}\"?`)) {
      return;
    }

    try {
      await sponsorService.delete(item.id);
      showToast({ variant: "success", message: "Спонсор удален" });
      if (items.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await loadSponsors();
      }
    } catch {
      showToast({ variant: "error", message: "Не удалось удалить спонсора" });
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__heading">
        <h1 className="admin-dashboard__title">Спонсоры</h1>
        <p className="admin-dashboard__description">
          Управление списком спонсоров на главной и на странице поддержки
        </p>
      </div>

      <div className="admin-sponsors__layout">
        <section className="admin-sponsors__panel">
          <h2 className="admin-sponsors__panel-title">{formTitle}</h2>
          <form className="admin-sponsors__form" onSubmit={onSubmit}>
            <Input
              label="Имя"
              value={form.name}
              onChange={(value) => setForm((prev) => ({ ...prev, name: value }))}
              placeholder="ТОО Бильярд-Про"
              required
            />
            <Input
              label="Сумма"
              type="number"
              value={form.amount}
              onChange={(value) => setForm((prev) => ({ ...prev, amount: value }))}
              min={1}
              required
            />
            <SelectDropdown
              label="Валюта"
              value={form.currency}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, currency: value as SponsorCurrency }))
              }
              ariaLabel="Выбор валюты"
              options={[
                { value: "RUB", label: "RUB" },
                { value: "KZT", label: "KZT" },
              ]}
            />
            <SelectDropdown
              label="Тип спонсора"
              value={form.tier}
              onChange={(value) =>
                setForm((prev) => ({ ...prev, tier: value as SponsorTier }))
              }
              ariaLabel="Тип спонсора"
              options={[
                { value: "regular", label: "Обычный" },
                { value: "featured", label: "Крупный / Партнер" },
              ]}
            />

            <div className="admin-sponsors__form-actions">
              <button type="submit" className="admin-sponsors__btn admin-sponsors__btn--primary" disabled={saving}>
                {saving ? "Сохранение..." : editingId ? "Сохранить" : "Добавить"}
              </button>
              {editingId !== null ? (
                <button
                  type="button"
                  className="admin-sponsors__btn"
                  onClick={resetForm}
                  disabled={saving}
                >
                  Отмена
                </button>
              ) : null}
            </div>
          </form>
        </section>

        <section className="admin-sponsors__panel admin-sponsors__panel--grow">
          <div className="admin-sponsors__toolbar">
            <Input
              value={searchInput}
              onChange={setSearchInput}
              placeholder="Поиск по имени"
              leadingIcon="search"
            />
            <SelectDropdown
              value={currencyFilter}
              onChange={(value) => setCurrencyFilter(value as "all" | SponsorCurrency)}
              ariaLabel="Фильтр валюты"
              options={[
                { value: "all", label: "Все валюты" },
                { value: "RUB", label: "RUB" },
                { value: "KZT", label: "KZT" },
              ]}
            />
            <SelectDropdown
              value={tierFilter}
              onChange={(value) => setTierFilter(value as "all" | SponsorTier)}
              ariaLabel="Фильтр типа"
              options={[
                { value: "all", label: "Все типы" },
                { value: "regular", label: "Обычные" },
                { value: "featured", label: "Крупные / Партнеры" },
              ]}
            />
            <SelectDropdown
              value={sort}
              onChange={(value) => setSort(value as SponsorSortField)}
              ariaLabel="Сортировка"
              options={[
                { value: "createdAt", label: "По дате" },
                { value: "amount", label: "По сумме" },
              ]}
            />
            <SelectDropdown
              value={order}
              onChange={(value) => setOrder(value as SortOrder)}
              ariaLabel="Порядок"
              options={[
                { value: "desc", label: "По убыванию" },
                { value: "asc", label: "По возрастанию" },
              ]}
            />
          </div>

          <div className="admin-sponsors__meta">Всего спонсоров: {total}</div>

          {loading ? <p className="admin-sponsors__state">Загрузка...</p> : null}
          {error ? <p className="admin-sponsors__state admin-sponsors__state--error">{error}</p> : null}
          {!loading && !error && items.length === 0 ? (
            <p className="admin-sponsors__state">Список пуст.</p>
          ) : null}

          {!loading && !error && items.length > 0 ? (
            <>
              <div className="admin-sponsors__table-wrap">
                <table className="admin-sponsors__table">
                  <thead>
                    <tr>
                      <th>Имя</th>
                      <th>Сумма</th>
                      <th>Дата</th>
                      <th>Действия</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item) => (
                      <tr key={item.id}>
                        <td>{item.name}</td>
                        <td>{formatAmount(item.amount, item.currency)}</td>
                        <td>{formatDateIso(item.createdAt)}</td>
                        <td>
                          <div className="admin-sponsors__row-actions">
                            <button type="button" className="admin-sponsors__btn" onClick={() => onEdit(item)}>
                              Изменить
                            </button>
                            <button
                              type="button"
                              className="admin-sponsors__btn admin-sponsors__btn--danger"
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
                ariaLabel="Пагинация спонсоров в админке"
              />
            </>
          ) : null}
        </section>
      </div>
    </div>
  );
}
