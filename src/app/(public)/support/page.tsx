"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Heart, CreditCard } from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import Pagination from "@/components/page/Pagination";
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

export default function SupportPage() {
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
                  <label>Компания: ООО &quot;БИЛЬЯРД-СЕРВИС&quot;</label>
                </div>

                <div className="payment-form__row">
                  <div className="payment-form__group">
                    <label>ИНН: 7712345678</label>
                  </div>
                  <div className="payment-form__group">
                    <label>КПП: 771001001</label>
                  </div>
                </div>

                <div className="payment-form__group">
                  <label>ОГРН: 1237700123456</label>
                </div>

                <div className="payment-form__group">
                  <label>
                    Юридический адрес: 125009, г. Москва, Пресненская набережная, д. 12, офис 501
                  </label>
                </div>

                <div className="payment-form__group">
                  <label>Банк: ПАО СБЕРБАНК</label>
                </div>

                <div className="payment-form__row">
                  <div className="payment-form__group">
                    <label>БИК: 044525225</label>
                  </div>
                  <div className="payment-form__group">
                    <label>К/с: 30101810400000000225</label>
                  </div>
                </div>

                <div className="payment-form__group">
                  <label>Р/с: 40702810000000123456</label>
                </div>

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
