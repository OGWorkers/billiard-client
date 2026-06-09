"use client";

import { useCallback, useEffect, useState } from "react";
import PrimaryButton from "@/components/button/PrimaryButton";
import Input from "@/components/form/InputComponent";
import { useToast } from "@/components/toast/ToastProvider";
import "@/styles/buttons/PrimaryButton.css";
import { siteContactService } from "@/services/siteContactService";
import { formatPhoneNumber } from "@/utils/contactPhone";
import type { SiteContactSettings } from "@/types/siteContact";
import "@/styles/admin/AdminDashboard.css";
import "@/styles/admin/AdminSiteContact.css";

type FormState = {
  telegramUrl: string;
  whatsappUrl: string;
  phone: string;
  email: string;
  address: string;
  company: string;
  inn: string;
  kpp: string;
  ogrn: string;
  legalAddress: string;
  bank: string;
  bik: string;
  correspondentAccount: string;
  checkingAccount: string;
};

const EMPTY_FORM: FormState = {
  telegramUrl: "",
  whatsappUrl: "",
  phone: "",
  email: "",
  address: "",
  company: "",
  inn: "",
  kpp: "",
  ogrn: "",
  legalAddress: "",
  bank: "",
  bik: "",
  correspondentAccount: "",
  checkingAccount: "",
};

function toFormState(settings: SiteContactSettings): FormState {
  return {
    telegramUrl: settings.telegramUrl ?? "",
    whatsappUrl: settings.whatsappUrl ?? "",
    phone: settings.phone ?? "",
    email: settings.email ?? "",
    address: settings.address ?? "",
    company: settings.company ?? "",
    inn: settings.inn ?? "",
    kpp: settings.kpp ?? "",
    ogrn: settings.ogrn ?? "",
    legalAddress: settings.legalAddress ?? "",
    bank: settings.bank ?? "",
    bik: settings.bik ?? "",
    correspondentAccount: settings.correspondentAccount ?? "",
    checkingAccount: settings.checkingAccount ?? "",
  };
}

function formatUpdatedAt(iso?: string) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function AdminSiteContactPage() {
  const { showToast } = useToast();

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [updatedAt, setUpdatedAt] = useState<string | undefined>();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await siteContactService.getAdmin();
      setForm(toFormState(data));
      setUpdatedAt(data.updatedAt);
    } catch {
      setError("Не удалось загрузить контактную информацию.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSettings();
  }, [loadSettings]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const email = form.email.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast({ variant: "warning", message: "Введите корректный email" });
      return;
    }

    setSaving(true);
    try {
      const saved = await siteContactService.update({
        telegramUrl: form.telegramUrl.trim() || null,
        whatsappUrl: form.whatsappUrl.trim() || null,
        phone: form.phone.trim() || null,
        email: email || null,
        address: form.address.trim() || null,
        company: form.company.trim() || null,
        inn: form.inn.trim() || null,
        kpp: form.kpp.trim() || null,
        ogrn: form.ogrn.trim() || null,
        legalAddress: form.legalAddress.trim() || null,
        bank: form.bank.trim() || null,
        bik: form.bik.trim() || null,
        correspondentAccount: form.correspondentAccount.trim() || null,
        checkingAccount: form.checkingAccount.trim() || null,
      });
      setForm(toFormState(saved));
      setUpdatedAt(saved.updatedAt);
      showToast({ variant: "success", message: "Контактная информация сохранена" });
    } catch {
      showToast({ variant: "error", message: "Не удалось сохранить изменения" });
    } finally {
      setSaving(false);
    }
  };

  const updatedLabel = formatUpdatedAt(updatedAt);

  return (
    <div className="admin-dashboard">
      <div className="admin-dashboard__heading">
        <h1 className="admin-dashboard__title">Контакты сайта</h1>
        <p className="admin-dashboard__description">
          Контактные данные поддержки и платёжные реквизиты для страниц «Контакты» и «Поддержка»
        </p>
      </div>

      <div className="admin-site-contact__layout">
        {loading && <p className="admin-site-contact__state">Загрузка...</p>}
        {error && (
          <p className="admin-site-contact__state admin-site-contact__state--error">{error}</p>
        )}

        {!loading && !error && (
          <form className="admin-site-contact__form" onSubmit={onSubmit} noValidate>
              <section className="admin-site-contact__panel admin-site-contact__panel--payment">
                <div className="admin-site-contact__section">
                  <h2 className="admin-site-contact__section-title">Платёжные реквизиты</h2>
                  <p className="admin-site-contact__section-desc">
                    Отображаются на странице «Поддержка»
                  </p>

                  <Input
                    label="Компания"
                    value={form.company}
                    onChange={(value) => setField("company", value)}
                    placeholder="ООО «Пример»"
                  />
                  <Input
                    label="ИНН"
                    value={form.inn}
                    onChange={(value) => setField("inn", value)}
                    placeholder="1234567890"
                  />
                  <Input
                    label="КПП"
                    value={form.kpp}
                    onChange={(value) => setField("kpp", value)}
                    placeholder="123456789"
                  />
                  <Input
                    label="ОГРН"
                    value={form.ogrn}
                    onChange={(value) => setField("ogrn", value)}
                    placeholder="1234567890123"
                  />
                  <Input
                    label="Юридический адрес"
                    value={form.legalAddress}
                    onChange={(value) => setField("legalAddress", value)}
                    placeholder="г. Алматы, ул. Примерная, 1"
                  />
                  <Input
                    label="Банк"
                    value={form.bank}
                    onChange={(value) => setField("bank", value)}
                    placeholder="АО «Банк»"
                  />
                  <Input
                    label="БИК"
                    value={form.bik}
                    onChange={(value) => setField("bik", value)}
                    placeholder="123456789"
                  />
                  <Input
                    label="Корр. счёт"
                    value={form.correspondentAccount}
                    onChange={(value) => setField("correspondentAccount", value)}
                    placeholder="30101810100000000000"
                  />
                  <Input
                    label="Расчётный счёт"
                    value={form.checkingAccount}
                    onChange={(value) => setField("checkingAccount", value)}
                    placeholder="40702810100000000000"
                  />
                </div>
              </section>

              <section className="admin-site-contact__panel admin-site-contact__panel--channels">
                <div className="admin-site-contact__section">
                  <h2 className="admin-site-contact__section-title">Каналы связи</h2>
                  <p className="admin-site-contact__section-desc">
                    Отображаются на странице «Контакты»
                  </p>

                  <Input
                    label="Telegram (ссылка)"
                    value={form.telegramUrl}
                    onChange={(value) => setField("telegramUrl", value)}
                    placeholder="https://t.me/billiard_support"
                  />
                  <Input
                    label="WhatsApp (ссылка)"
                    value={form.whatsappUrl}
                    onChange={(value) => setField("whatsappUrl", value)}
                    placeholder="https://wa.me/77000000000"
                  />
                  <Input
                    label="Телефон"
                    value={form.phone}
                    onChange={(value) => setField("phone", formatPhoneNumber(value))}
                    placeholder="+7 700 000-00-00"
                  />
                  <Input
                    label="Email"
                    type="text"
                    value={form.email}
                    onChange={(value) => setField("email", value)}
                    placeholder="support@billiard.kz"
                  />
                  <Input
                    label="Адрес"
                    value={form.address}
                    onChange={(value) => setField("address", value)}
                    placeholder="Город, улица, офис"
                  />
                </div>
              </section>

              <div className="admin-site-contact__footer">
                {updatedLabel && (
                  <p className="admin-site-contact__updated">Последнее обновление: {updatedLabel}</p>
                )}

                <div className="admin-site-contact__form-actions">
                  <PrimaryButton
                    text={saving ? "Сохранение..." : "Сохранить"}
                    htmlType="submit"
                    disabled={saving}
                  />
                </div>
              </div>
          </form>
        )}
      </div>
    </div>
  );
}
