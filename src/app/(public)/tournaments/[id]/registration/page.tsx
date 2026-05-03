"use client";

import { useState, useEffect, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useUserAuth } from "@/hooks/useUserAuth";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import { geoService } from "@/services/geoService";
import { tournamentService } from "@/services/tournamentsService";
import { getUserErrorMessage } from "@/utils/userError";
import { toast } from "sonner";
import { Calendar, Edit, Mail, MapPin, PencilLine, Phone, SendHorizontal, User, X } from "lucide-react";
import "@/styles/layout/AppSectionBand.css";
import "@/styles/forms/ProfileEditorForm.css";
import "@/app/(public)/profile/profile.css";
import "@/app/(public)/profile/update/profile-update.css";
import "@/app/(public)/contact/contact.css";

export default function TournamentRegistrationWaitingPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const routeSlug = params?.id?.trim() ?? "";
  const { user } = useUserAuth();
  const filledFromUserRef = useRef(false);
  const [tournamentMeta, setTournamentMeta] = useState<{ id: number; slug: string } | null>(null);

  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    birthDate: "",
    middleName: "",
    email: "",
    phone: "",
    country: "",
    gender: "",
    city: "",
    description: "",
  });

  const [countryCode, setCountryCode] = useState("");
  const [countries, setCountries] = useState<{ value: string; label: string }[]>([]);
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadTournamentMeta() {
      if (!routeSlug) {
        setTournamentMeta(null);
        return;
      }

      try {
        const data = await tournamentService.getById(routeSlug);
        if (!cancelled && data) {
          setTournamentMeta({ id: data.id, slug: data.slug });
        }
      } catch {
        if (!cancelled) {
          setTournamentMeta(null);
        }
      }
    }

    void loadTournamentMeta();
    return () => {
      cancelled = true;
    };
  }, [routeSlug]);

  useEffect(() => {
    if (!user || filledFromUserRef.current) return;
    filledFromUserRef.current = true;

    setForm((prev) => ({
      ...prev,
      firstName: user.firstName || prev.firstName,
      lastName: user.lastName || prev.lastName,
      middleName: user.middleName || prev.middleName,
      birthDate: user.birthDate ? user.birthDate.split("T")[0] : prev.birthDate,
      email: user.email?.trim() || prev.email,
      phone: user.phone?.trim() || prev.phone,
      gender: user.gender || prev.gender,
      country: user.country || prev.country,
      city: user.city || prev.city,
    }));
  }, [user]);

  useEffect(() => {
    if (!countries.length || !form.country || countryCode) return;
    const match = countries.find((c) => c.label === form.country);
    if (match) setCountryCode(match.value);
  }, [countries, form.country, countryCode]);

  const genderOptions = [
    { value: "", label: "Выберите" },
    { value: "male", label: "Мужской" },
    { value: "female", label: "Женский" },
  ];

  const setField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const data = await geoService.getCountries();
        const normalized = data.map((country) => ({
          value: country.code,
          label: country.name,
        }));
        setCountries(normalized);
      } catch (error) {
        console.error("Failed to load countries:", error);
      }
    };

    loadCountries();
  }, []);

  useEffect(() => {
    if (!countryCode) return;

    const loadCities = async () => {
      try {
        const data = await geoService.getCities(countryCode);
        const normalized = data.map((city) => ({
          value: city,
          label: city,
        }));
        setCities(normalized);
      } catch (error) {
        console.error("Failed to load cities:", error);
      }
    };

    loadCities();
  }, [countryCode]);

  const handleBirthDateChange = (value: string) => {
    const [rawYear = "", rawMonth = "", rawDay = ""] = value.split("-");
    const year = rawYear.slice(0, 4);
    const month = rawMonth.slice(0, 2);
    const day = rawDay.slice(0, 2);
    const normalized = [year, month, day].filter(Boolean).join("-");
    setField("birthDate", normalized);
  };

  const handlePhoneChange = (value: string) => {
    const digits = value.replace(/\D/g, "");
    if (!digits) {
      setField("phone", "");
      return;
    }

    const normalized = digits.slice(0, 11);
    const countryCode = normalized.slice(0, 1);
    const phoneDigits = normalized.slice(1);
    const part1 = phoneDigits.slice(0, 3);
    const part2 = phoneDigits.slice(3, 6);
    const part3 = phoneDigits.slice(6, 8);
    const part4 = phoneDigits.slice(8, 10);

    let formatted = `+${countryCode}`;
    if (part1) formatted += ` ${part1}`;
    if (part2) formatted += ` ${part2}`;
    if (part3) formatted += `-${part3}`;
    if (part4) formatted += `-${part4}`;

    setField("phone", formatted);
  };

  const handleCancel = () => {
    const destinationSlug = tournamentMeta?.slug || routeSlug;
    router.push(`/tournaments/${destinationSlug}`);
  };

  const handleSubmit = async () => {
    if (!form.firstName || !form.lastName || !form.birthDate || !form.phone || !form.gender) {
      toast.error("Заполните все обязательные поля");
      return;
    }
    const emailTrim = form.email.trim();
    if (emailTrim && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      toast.error("Укажите корректный email или оставьте поле пустым.");
      return;
    }
    if (form.description.trim().length < 10) {
      toast.error("Описание должно содержать минимум 10 символов");
      return;
    }
    if (!tournamentMeta?.id) {
      toast.error("Не удалось определить турнир для регистрации");
      return;
    }

    setSubmitting(true);
    try {
      await tournamentService.createApplication({
        tournamentId: tournamentMeta.id,
        firstName: form.firstName,
        lastName: form.lastName,
        ...(form.middleName.trim() ? { middleName: form.middleName.trim() } : {}),
        birthDate: form.birthDate ? `${form.birthDate}T00:00:00Z` : "",
        ...(emailTrim ? { email: emailTrim } : {}),
        phone: form.phone,
        gender: form.gender,
        countryCode,
        city: form.city,
        bio: form.description,
      });
      toast.success("Заявка отправлена");
      router.push(`/tournaments/${tournamentMeta.slug || routeSlug}`);
    } catch (e) {
      toast.error(getUserErrorMessage(e, "Не удалось отправить заявку"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="page-shell profile-update-page">
      <div className="page-shell__wrap max-w w-full">
        <section className="app-section-band profile-update-page__band">
          <div className="app-section-band__bg" />
          <div className="app-section-band__container profile-update-page__band-container">
            <AppBreadcrumbs
              className="profile-update-page__breadcrumbs"
              ariaLabel="Навигация по странице регистрации турнира"
            />
            <div className="profile-update-page__hero">
              <div className="profile-update-page__hero-copy">
                <span className="app-section-band__subtitle">
                  <PencilLine size={18} />
                  Регистрация на турнир
                </span>
                <h1 className="profile-update-page__title">Форма регистрации</h1>
                <p className="profile-update-page__lead">
                  Заполните данные участника для предварительной заявки на турнир.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="profile-update-page__card">
          <div className="profile-editor-form__grid register-card__grid">
            <label className="profile-editor-form__field register-field">
              <Input
                label="Имя"
                required
                value={form.firstName}
                onChange={(value) => setField("firstName", value)}
                placeholder="Введите имя"
                leadingIcon={<User size={14} />}
              />
            </label>
            <label className="profile-editor-form__field register-field">
              <Input
                label="Фамилия"
                required
                value={form.lastName}
                onChange={(value) => setField("lastName", value)}
                placeholder="Введите фамилию"
                leadingIcon={<User size={14} />}
              />
            </label>
            <label className="profile-editor-form__field register-field">
              <Input
                label="Дата рождения"
                required
                type="date"
                value={form.birthDate}
                onChange={handleBirthDateChange}
                leadingIcon={<Calendar size={14} />}
              />
            </label>
            <label className="profile-editor-form__field register-field">
              <Input
                label="Отчество"
                value={form.middleName}
                onChange={(value) => setField("middleName", value)}
                placeholder="Введите отчество"
                leadingIcon={<User size={14} />}
              />
            </label>
            <label className="profile-editor-form__field profile-editor-form__field--full register-field">
              <Input
                label="Электронная почта (необязательная)"
                type="email"
                value={form.email}
                onChange={(value) => setField("email", value)}
                placeholder="name@example.com"
                leadingIcon={<Mail size={14} />}
              />
            </label>
            <label className="profile-editor-form__field register-field">
              <Input
                label="Номер телефона"
                required
                type="tel"
                value={form.phone}
                onChange={handlePhoneChange}
                placeholder="+7 000 000-00-00"
                leadingIcon={<Phone size={14} />}
              />
            </label>
            <div className="profile-editor-form__field register-field">
              <ComboboxComponent
                items={countries}
                label="Выберите страну"
                value={form.country}
                placeholder="Страна"
                getKey={(item) => item.value}
                getValue={(item) => item.label}
                onChange={(key, value) => {
                  setCountryCode(key);
                  setField("country", value);
                  setField("city", ""); // Reset city when country changes
                }}
                leadingIcon={<MapPin size={14} />}
              />
            </div>
            <div className="profile-editor-form__field register-field">
              <SelectDropdown
                label="Пол"
                required
                value={form.gender}
                options={genderOptions}
                onChange={(value) => setField("gender", value)}
                ariaLabel="Пол участника"
                leadingIcon={<User size={14} />}
              />
            </div>
            <div className="profile-editor-form__field register-field">
              <ComboboxComponent
                items={cities}
                label="Выберите город"
                value={form.city}
                placeholder="Город"
                getKey={(item) => item.value}
                getValue={(item) => item.label}
                onChange={(_, value) => setField("city", value)}
                leadingIcon={<MapPin size={14} />}
              />
            </div>
            <label className={`contact-field contact-field--textarea profile-editor-form__field--full`}>
              <span className="app-input__label">
                Описание
                <span className="app-input__label-star" aria-hidden="true">
                  {" *"}
                </span>
              </span>
              <div className="contact-field__textarea-wrap">
                <Edit size={14} />
                <textarea
                  value={form.description}
                  placeholder="Кратко расскажите о вашем уровне игры и игровом опыте."
                  onChange={(event) => setField("description", event.target.value)}
                  rows={4}
                />
              </div>
              <div className="contact-field__meta">
                <small>Минимум 10 символов</small>
                <small>{form.description.trim().length}/10</small>
              </div>
            </label>
          </div>
          <div className="profile-editor-form__actions">
            <PrimaryIconButton
              text="Отмена"
              icon={X}
              onClick={handleCancel}
              className="profile-editor-form__button"
            />
            <PrimaryIconButton
              text={submitting ? "Отправка..." : "Отправить"}
              icon={SendHorizontal}
              onClick={handleSubmit}
              className="profile-editor-form__button"
              disabled={submitting}
            />
          </div>
        </section>
      </div>
    </main>
  );
}
