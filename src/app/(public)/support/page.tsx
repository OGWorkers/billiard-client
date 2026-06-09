"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Heart, CreditCard } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import Pagination from "@/components/page/Pagination";
import { useSiteContactInfo } from "@/hooks/useSiteContactInfo";
import { displayOrFallback } from "@/services/siteContactService";
import { sponsorService } from "@/services/sponsorService";
import type { Sponsor, SponsorCurrency } from "@/types/sponsor";
import "./SupportPage.css";

const LIMIT = 20;

function formatAmount(amount: number, currency: SponsorCurrency) {
  const locale = currency === "KZT" ? "kk-KZ" : "ru-RU";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function PaymentField({ id, label, value, loading }: { id: string; label: string; value: string | null | undefined; loading: boolean }) {
  const text = value?.trim();
  const isEmpty = !text;

  return (
    <div className="payment-form__group">
      <label htmlFor={id}>{label}</label>
      <div
        id={id}
        className={`payment-form__field${isEmpty ? " payment-form__field--empty" : ""}`}
      >
        {loading && isEmpty ? "Загрузка..." : displayOrFallback(text, "Пока не указано")}
      </div>
    </div>
  );
}

export default function SupportPage() {
  const { settings: contactSettings, loading: contactLoading } = useSiteContactInfo();
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [currency, setCurrency] = useState<"all" | SponsorCurrency>("all");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPage(1);
  }, [search, currency]);

  useEffect(() => {
    let active = true;

    async function loadSponsors() {
      setLoading(true);
      setError(null);
      try {
        const res = await sponsorService.getAll({
          page,
          limit: LIMIT,
          search: search.trim() || undefined,
          currency: currency === "all" ? undefined : currency,
          sort: "createdAt",
          order: "desc",
        });
        if (!active) return;

        setSponsors(res.data);
        setTotal(res.meta.total);
        setTotalPages(Math.max(1, res.meta.totalPages));
      } catch {
        if (!active) return;
        setSponsors([]);
        setTotal(0);
        setTotalPages(1);
        setError("Не удалось загрузить список спонсоров.");
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadSponsors();
    return () => {
      active = false;
    };
  }, [page, search, currency]);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Поддержка проекта"
          title="Спонсоры"
          type="support"
          icon={Heart}
          filters={false}
          clubsCount={total}
          manager={false}
        />

        <div className="support-content">
          <motion.div
            className="support-sponsors"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="support-sponsors__header">
              <h2 className="support-sponsors__title">Наши спонсоры</h2>
              <p className="support-sponsors__meta">Записей на странице: {sponsors.length}</p>
            </div>

            <div className="support-sponsors__filters">
              <Input
                type="text"
                value={search}
                onChange={setSearch}
                placeholder="Поиск по имени"
                leadingIcon="search"
              />
              <SelectDropdown
                value={currency}
                onChange={(value) => setCurrency(value as "all" | SponsorCurrency)}
                ariaLabel="Фильтр по валюте"
                options={[
                  { value: "all", label: "Все валюты" },
                  { value: "RUB", label: "RUB" },
                  { value: "KZT", label: "KZT" },
                ]}
              />
            </div>

            {loading ? <p className="support-sponsors__state">Загрузка...</p> : null}
            {error ? <p className="support-sponsors__state support-sponsors__state--error">{error}</p> : null}
            {!loading && !error && sponsors.length === 0 ? (
              <p className="support-sponsors__state">Спонсоры не найдены.</p>
            ) : null}

            {!loading && !error && sponsors.length > 0 ? (
              <>
                <div className="support-sponsors__grid">
                  {sponsors.map((sponsor) => (
                    <div key={sponsor.id} className="support-sponsor-card">
                      <div className="support-sponsor__info">
                        <h3 className="support-sponsor__name">{sponsor.name}</h3>
                        <p className="support-sponsor__amount">
                          {formatAmount(sponsor.amount, sponsor.currency)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  ariaLabel="Пагинация спонсоров"
                  customClass="support-sponsors__pagination"
                />
              </>
            ) : null}
          </motion.div>

          <motion.div
            className="support-payment"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut", delay: 0.2 }}
          >
            <div className="support-payment__card card-surface">
              <div className="support-payment__header">
                <CreditCard className="support-payment__icon" />
                <h2 className="support-payment__title">Платежные реквизиты</h2>
              </div>

              <div className="payment-form">
                <div className="payment-form__company">
                  <PaymentField
                    id="payment-req-company"
                    label="Компания"
                    value={contactSettings.company}
                    loading={contactLoading}
                  />
                </div>

                <div className="payment-form__row">
                  <PaymentField
                    id="payment-req-inn"
                    label="ИНН"
                    value={contactSettings.inn}
                    loading={contactLoading}
                  />
                  <PaymentField
                    id="payment-req-kpp"
                    label="КПП"
                    value={contactSettings.kpp}
                    loading={contactLoading}
                  />
                </div>

                <PaymentField
                  id="payment-req-ogrn"
                  label="ОГРН"
                  value={contactSettings.ogrn}
                  loading={contactLoading}
                />

                <PaymentField
                  id="payment-req-addr"
                  label="Юридический адрес"
                  value={contactSettings.legalAddress}
                  loading={contactLoading}
                />

                <PaymentField
                  id="payment-req-bank"
                  label="Банк"
                  value={contactSettings.bank}
                  loading={contactLoading}
                />

                <div className="payment-form__row">
                  <PaymentField
                    id="payment-req-bik"
                    label="БИК"
                    value={contactSettings.bik}
                    loading={contactLoading}
                  />
                  <PaymentField
                    id="payment-req-ks"
                    label="К/с"
                    value={contactSettings.correspondentAccount}
                    loading={contactLoading}
                  />
                </div>

                <PaymentField
                  id="payment-req-rs"
                  label="Р/с"
                  value={contactSettings.checkingAccount}
                  loading={contactLoading}
                />
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          className="support-cta"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut", delay: 0.3 }}
        />
      </div>
    </main>
  );
}
