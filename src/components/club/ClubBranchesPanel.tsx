"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { MapPin, Pencil, Phone, Plus, Save, Trash2, X } from "lucide-react";
import { clubService } from "@/services/clubService";
import { geoService } from "@/services/geoService";
import type { ClubBranch, CreateClubBranchRequest } from "@/types/club";
import { formatPhoneNumber } from "@/utils/contactPhone";
import { getUserErrorMessage } from "@/utils/userError";
import { useToast } from "@/components/toast/ToastProvider";
import Input from "@/components/form/InputComponent";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";

type ClubBranchesPanelProps = {
  clubId: number;
  canManage: boolean;
  /** Страна клуба (как в карточке) — для загрузки списка городов */
  clubCountryName: string;
};

const emptyForm: CreateClubBranchRequest = {
  city: "",
  address: "",
  contactPhone: "",
};

function resolveCountryCode(
  countries: { code: string; name: string }[],
  raw: string,
): string {
  const name = raw.trim();
  if (!name) return "";
  const lower = name.toLowerCase();
  const exact =
    countries.find((c) => c.name.trim().toLowerCase() === lower) ??
    countries.find((c) => c.code.toLowerCase() === lower);
  if (exact) return exact.code;
  return (
    countries.find(
      (c) =>
        c.name.toLowerCase().includes(lower) || lower.includes(c.name.toLowerCase()),
    )?.code ?? ""
  );
}

export default function ClubBranchesPanel({
  clubId,
  canManage,
  clubCountryName,
}: ClubBranchesPanelProps) {
  const { showToast } = useToast();
  const [branches, setBranches] = useState<ClubBranch[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<CreateClubBranchRequest>(emptyForm);
  /** Редактирование: id филиала; форма показывается под этой строкой */
  const [editingBranchId, setEditingBranchId] = useState<number | null>(null);
  /** Создание: форма в конце списка */
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ClubBranch | null>(null);
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const [countryCode, setCountryCode] = useState("");
  const [cities, setCities] = useState<string[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);

  const formOpen = editingBranchId !== null || isCreating;

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const countries = await geoService.getCountries();
        if (cancelled) return;
        setCountryCode(resolveCountryCode(countries, clubCountryName));
      } catch {
        if (!cancelled) setCountryCode("");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [clubCountryName]);

  useEffect(() => {
    if (!countryCode) {
      setCities([]);
      return;
    }
    let cancelled = false;
    setCitiesLoading(true);
    void geoService
      .getCities(countryCode)
      .then((list) => {
        if (!cancelled) setCities(list);
      })
      .catch(() => {
        if (!cancelled) setCities([]);
      })
      .finally(() => {
        if (!cancelled) setCitiesLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [countryCode]);

  const cityComboboxItems = useMemo(() => {
    const list = cities.map((c) => ({ value: c, label: c }));
    const v = form.city.trim();
    if (v && !list.some((x) => x.value === v)) {
      return [{ value: v, label: v }, ...list];
    }
    return list;
  }, [cities, form.city]);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const list = await clubService.getBranches(clubId);
      setBranches(list);
    } catch {
      setBranches([]);
    } finally {
      setLoading(false);
    }
  }, [clubId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  async function handleSubmit() {
    setSubmitAttempted(true);
    const city = form.city.trim();
    const address = form.address.trim();
    if (!city || !address) {
      showToast({
        variant: "error",
        title: "Заполните поля",
        message: "Укажите город и адрес филиала.",
      });
      return;
    }

    const payload: CreateClubBranchRequest = {
      city,
      address,
      ...(form.contactPhone?.trim() ? { contactPhone: form.contactPhone.trim() } : {}),
    };

    setSaving(true);
    try {
      if (editingBranchId != null) {
        await clubService.updateBranch(editingBranchId, payload);
        showToast({ variant: "success", message: "Филиал обновлён." });
      } else {
        await clubService.createBranch(clubId, payload);
        showToast({ variant: "success", message: "Филиал добавлен." });
      }
      setForm(emptyForm);
      setEditingBranchId(null);
      setIsCreating(false);
      setSubmitAttempted(false);
      await reload();
    } catch (e) {
      showToast({
        variant: "error",
        title: "Не удалось сохранить",
        message: getUserErrorMessage(e, "Проверьте данные и попробуйте снова."),
      });
    } finally {
      setSaving(false);
    }
  }

  function startEdit(b: ClubBranch) {
    setSubmitAttempted(false);
    setIsCreating(false);
    setEditingBranchId(b.id);
    setForm({
      city: b.city,
      address: b.address,
      contactPhone: formatPhoneNumber(b.contactPhone ?? ""),
    });
  }

  function startCreate() {
    setSubmitAttempted(false);
    setEditingBranchId(null);
    setForm(emptyForm);
    setIsCreating(true);
  }

  function cancelForm() {
    setForm(emptyForm);
    setEditingBranchId(null);
    setIsCreating(false);
    setSubmitAttempted(false);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    const idToDelete = deleteTarget.id;
    setSaving(true);
    try {
      await clubService.deleteBranch(idToDelete);
      showToast({ variant: "success", message: "Филиал удалён." });
      setDeleteTarget(null);
      if (editingBranchId === idToDelete) {
        cancelForm();
      }
      await reload();
    } catch (e) {
      showToast({
        variant: "error",
        title: "Удаление невозможно",
        message: getUserErrorMessage(
          e,
          "Нельзя удалить последний филиал или площадку с турнирами.",
        ),
      });
    } finally {
      setSaving(false);
    }
  }

  const cityInvalid = submitAttempted && !form.city.trim();

  const formGrid = (
    <>
      <label className="club-branches-panel__combobox-field">
        <ComboboxComponent
          items={cityComboboxItems}
          label="Город"
          required
          value={form.city}
          placeholder={citiesLoading ? "Загрузка городов…" : "Выберите город"}
          disabled={citiesLoading || !countryCode}
          invalid={cityInvalid}
          emptyText="Город не найден"
          getKey={(item) => item.value}
          getValue={(item) => item.label}
          onChange={(_, value) => setForm((p) => ({ ...p, city: value }))}
        />
      </label>
      {!countryCode ? (
        <p className="club-branches-panel__hint club-branches-panel__hint--warn">
          Не удалось сопоставить страну клуба со справочником. Проверьте поле «Страна» в редактировании
          клуба.
        </p>
      ) : null}
      <Input
        label="Адрес"
        required
        value={form.address}
        onChange={(v) => setForm((p) => ({ ...p, address: v }))}
        invalid={submitAttempted && !form.address.trim()}
        leadingIcon={<MapPin size={14} />}
      />
      <Input
        label="Телефон"
        type="tel"
        value={form.contactPhone ?? ""}
        onChange={(v) => setForm((p) => ({ ...p, contactPhone: formatPhoneNumber(v) }))}
        placeholder="+7 000 000-00-00"
        leadingIcon={<Phone size={14} />}
      />
    </>
  );

  function renderInlineForm(title: string, isEdit: boolean) {
    return (
      <div className="club-branches-panel__form club-branches-panel__form--inline">
        <div className="club-branches-panel__form-head">
          <h3 className="club-branches-panel__form-title">{title}</h3>
          <button type="button" className="club-branches-panel__close" onClick={cancelForm} aria-label="Закрыть">
            <X size={18} />
          </button>
        </div>
        <div className="club-branches-panel__form-grid">{formGrid}</div>
        <div className="club-branches-panel__form-actions">
          <SecondaryIconButton icon={X} text="Отмена" onClick={cancelForm} disabled={saving} />
          <PrimaryIconButton
            icon={isEdit ? Save : Plus}
            text={
              saving ? "Сохранение…" : isEdit ? "Сохранить" : "Создать"
            }
            onClick={() => void handleSubmit()}
            disabled={saving}
          />
        </div>
      </div>
    );
  }

  return (
    <section
      className="club-profile__card club-branches-panel"
      aria-labelledby="club-branches-heading"
    >
      <div className="club-profile__section-head">
        <h2 id="club-branches-heading" className="club-profile__section-title">
          Адреса и филиалы
        </h2>
        {canManage && !formOpen ? (
          <PrimaryIconButton
            icon={Plus}
            text="Добавить"
            className="club-branches-panel__add-btn"
            onClick={startCreate}
          />
        ) : null}
      </div>

      {loading ? (
        <LoadingSkeleton lines={3} />
      ) : branches.length === 0 && !canManage ? (
        <p className="club-profile__contact-row text-sm opacity-80">
          Список филиалов пока не опубликован.
        </p>
      ) : (
        <ul className="club-branches-panel__list">
          {branches.map((b) => (
            <li key={b.id} className="club-branches-panel__item-wrap">
              <div className="club-branches-panel__item">
                <div className="club-branches-panel__body">
                  <p className="club-branches-panel__line">
                    <MapPin size={14} className="club-branches-panel__icon" aria-hidden />
                    <span>
                      {[b.city, b.address].filter(Boolean).join(", ")}
                      {b.isPrimary ? (
                        <span className="club-branches-panel__badge">основной</span>
                      ) : null}
                    </span>
                  </p>
                  {b.contactPhone?.trim() ? (
                    <p className="club-branches-panel__line club-branches-panel__line--muted">
                      <Phone size={14} className="club-branches-panel__icon" aria-hidden />
                      <a href={`tel:${b.contactPhone.replace(/\s/g, "")}`}>{b.contactPhone}</a>
                    </p>
                  ) : null}
                </div>
                {canManage ? (
                  <div className="club-branches-panel__actions">
                    <SecondaryIconButton
                      icon={Pencil}
                      text={editingBranchId === b.id ? "Закрыть" : "Редактировать"}
                      className="club-branches-panel__action-btn"
                      onClick={() => {
                        if (editingBranchId === b.id) {
                          cancelForm();
                        } else {
                          startEdit(b);
                        }
                      }}
                    />
                    <SecondaryIconButton
                      icon={Trash2}
                      text="Удалить"
                      className="club-branches-panel__action-btn"
                      onClick={() => setDeleteTarget(b)}
                    />
                  </div>
                ) : null}
              </div>
              {canManage && editingBranchId === b.id
                ? renderInlineForm("Редактирование филиала", true)
                : null}
            </li>
          ))}
          {canManage && isCreating ? (
            <li className="club-branches-panel__item-wrap club-branches-panel__item-wrap--create">
              {renderInlineForm("Новый филиал", false)}
            </li>
          ) : null}
        </ul>
      )}

      <ConfirmDialog
        isOpen={deleteTarget != null}
        title="Удалить филиал?"
        description={
          deleteTarget ? `${deleteTarget.city}, ${deleteTarget.address}` : ""
        }
        confirmText="Удалить"
        cancelText="Отмена"
        isConfirming={saving}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </section>
  );
}
