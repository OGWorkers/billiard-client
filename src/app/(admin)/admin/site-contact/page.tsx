"use client";

import { useCallback, useEffect, useState } from "react";
import PrimaryButton from "@/components/button/PrimaryButton";
import Input from "@/components/form/InputComponent";
import TournamentCoverFormField from "@/components/tournament/TournamentCoverFormField";
import { useToast } from "@/components/toast/ToastProvider";
import "@/styles/buttons/PrimaryButton.css";
import { siteContactService } from "@/services/siteContactService";
import { subscriptionService } from "@/services/subscriptionService";
import { formatPhoneNumber } from "@/utils/contactPhone";
import { getUserErrorMessage } from "@/utils/userError";
import type { SiteContactSettings } from "@/types/siteContact";
import type { SubscriptionPaymentInfo } from "@/types/subscription";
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
  subscriptionQrImageUrl: string;
  subscriptionAmount: string;
  subscriptionCurrency: string;
  subscriptionPeriodMonths: string;
  subscriptionPaymentInstructions: string;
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
  subscriptionQrImageUrl: "",
  subscriptionAmount: "",
  subscriptionCurrency: "KZT",
  subscriptionPeriodMonths: "1",
  subscriptionPaymentInstructions: "",
};

function contactToFormState(settings: SiteContactSettings): FormState {
  return {
    ...EMPTY_FORM,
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

function paymentToFormState(payment: SubscriptionPaymentInfo): Pick<
  FormState,
  | "subscriptionQrImageUrl"
  | "subscriptionAmount"
  | "subscriptionCurrency"
  | "subscriptionPeriodMonths"
  | "subscriptionPaymentInstructions"
> {
  return {
    subscriptionQrImageUrl: payment.qrImageUrl ?? "",
    subscriptionAmount: payment.amount != null ? String(payment.amount) : "",
    subscriptionCurrency: payment.currency ?? "KZT",
    subscriptionPeriodMonths:
      payment.periodMonths != null && payment.periodMonths > 0
        ? String(payment.periodMonths)
        : "1",
    subscriptionPaymentInstructions: payment.instructions ?? "",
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
  const [uploadingQr, setUploadingQr] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentLoadWarning, setPaymentLoadWarning] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    setLoading(true);
    setError(null);
    setPaymentLoadWarning(null);

    const [contactResult, paymentResult] = await Promise.allSettled([
      siteContactService.getAdmin(),
      subscriptionService.getAdminPaymentSettings(),
    ]);

    if (contactResult.status === "fulfilled") {
      const nextForm = contactToFormState(contactResult.value);
      setUpdatedAt(contactResult.value.updatedAt);

      if (paymentResult.status === "fulfilled") {
        setForm({ ...nextForm, ...paymentToFormState(paymentResult.value) });
      } else {
        setForm(nextForm);
        setPaymentLoadWarning(
          "Не удалось загрузить настройки оплаты подписки. Контакты доступны, блок подписки можно заполнить заново.",
        );
      }
    } else {
      setError("Не удалось загрузить контактную информацию.");
    }

    setLoading(false);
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

    const qrImageUrl = form.subscriptionQrImageUrl.trim();
    const amountRaw = form.subscriptionAmount.trim();
    const amount = Number(amountRaw);
    const currency = form.subscriptionCurrency.trim();
    const periodMonthsRaw = form.subscriptionPeriodMonths.trim();
    const periodMonths = Number(periodMonthsRaw);
    const instructions = form.subscriptionPaymentInstructions.trim();

    if (!qrImageUrl) {
      showToast({ variant: "warning", message: "Загрузите QR-код для оплаты подписки" });
      return;
    }
    if (!amountRaw || !Number.isFinite(amount) || amount <= 0) {
      showToast({ variant: "warning", message: "Укажите корректную сумму подписки" });
      return;
    }
    if (!currency) {
      showToast({ variant: "warning", message: "Укажите валюту подписки" });
      return;
    }
    if (!periodMonthsRaw || !Number.isFinite(periodMonths) || periodMonths <= 0) {
      showToast({ variant: "warning", message: "Укажите период подписки — целое число месяцев" });
      return;
    }
    if (!Number.isInteger(periodMonths)) {
      showToast({ variant: "warning", message: "Период укажите целым числом месяцев" });
      return;
    }
    if (!instructions) {
      showToast({ variant: "warning", message: "Добавьте инструкцию по оплате" });
      return;
    }

    setSaving(true);
    try {
      const [savedContact, savedPayment] = await Promise.all([
        siteContactService.update({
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
        }),
        subscriptionService.updateAdminPaymentSettings({
          qrImageUrl,
          amount,
          currency,
          periodMonths,
          instructions,
        }),
      ]);
      setForm({ ...contactToFormState(savedContact), ...paymentToFormState(savedPayment) });
      setUpdatedAt(savedContact.updatedAt);
      if (savedPayment.periodMonths !== periodMonths) {
        showToast({
          variant: "warning",
          message:
            "Контакты сохранены, но период подписки не обновился. Перезапустите сервер с новой версией.",
        });
        return;
      }
      showToast({ variant: "success", message: "Настройки сохранены" });
    } catch (err) {
      showToast({
        variant: "error",
        message: getUserErrorMessage(err, "Не удалось сохранить изменения"),
      });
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

        {!loading && !error && paymentLoadWarning && (
          <p className="admin-site-contact__state admin-site-contact__state--error" role="status">
            {paymentLoadWarning}
          </p>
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

              <section className="admin-site-contact__panel admin-site-contact__panel--subscription">
                <div className="admin-site-contact__section">
                  <h2 className="admin-site-contact__section-title">Оплата подписки</h2>
                  <p className="admin-site-contact__section-desc">
                    QR-код и сумма для страницы подписки организатора
                  </p>

                  <TournamentCoverFormField
                    label="QR-код для оплаты"
                    labelVariant="plain"
                    placeholderText="QR-код"
                    alt="QR-код для оплаты подписки"
                    hint="JPEG, PNG, WebP или GIF. После загрузки изображение будет показано на странице подписки."
                    coverUrl={form.subscriptionQrImageUrl}
                    onChange={(value) => setField("subscriptionQrImageUrl", value)}
                    disabled={saving}
                    onUploadingChange={setUploadingQr}
                  />
                  <Input
                    label="Сумма подписки"
                    value={form.subscriptionAmount}
                    onChange={(value) => setField("subscriptionAmount", value)}
                    placeholder="5000"
                  />
                  <Input
                    label="Валюта"
                    value={form.subscriptionCurrency}
                    onChange={(value) => setField("subscriptionCurrency", value)}
                    placeholder="KZT"
                  />
                  <Input
                    label="Период (месяцев)"
                    type="number"
                    value={form.subscriptionPeriodMonths}
                    onChange={(value) => setField("subscriptionPeriodMonths", value)}
                    placeholder="1"
                    min={1}
                    step={1}
                    required
                  />
                  <p className="admin-site-contact__section-desc">
                    1 месяц = 30 дней. Этот срок добавляется к подписке после подтверждения оплаты.
                  </p>
                  <label className="admin-site-contact__textarea-wrap">
                    <span className="admin-site-contact__textarea-label">
                      Инструкция по оплате
                    </span>
                    <textarea
                      className="admin-site-contact__textarea"
                      value={form.subscriptionPaymentInstructions}
                      onChange={(event) =>
                        setField("subscriptionPaymentInstructions", event.target.value)
                      }
                      placeholder="Отсканируйте QR в Kaspi и переведите указанную сумму."
                      rows={4}
                    />
                  </label>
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
                    disabled={saving || uploadingQr}
                  />
                </div>
              </div>
          </form>
        )}
      </div>
    </div>
  );
}
