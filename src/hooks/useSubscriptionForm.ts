"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast/ToastProvider";
import { useUserAuth } from "@/hooks/useUserAuth";
import { clubService } from "@/services/clubService";
import { geoService } from "@/services/geoService";
import { userService } from "@/services/userService";
import type { ClubListItem } from "@/types/club";
import type { LegalStatusFormState } from "@/types/profileLegalApplicationForm";
import type { SubscriptionPlan, UserMeSettings } from "@/types/user";
import { isValidContactPhone } from "@/utils/contactPhone";
import { isValidEmail } from "@/utils/email";
import type { LabeledOption } from "@/utils/labeledOption";
import { getUserErrorMessage } from "@/utils/userError";

const CLUB_SELECT_PREFIX: LabeledOption[] = [
  { value: "none", label: "Не являюсь руководителем клуба" },
  { value: "not_found", label: "Моего клуба нет в списке" },
];

function emptyForm(): LegalStatusFormState {
  return {
    firstName: "",
    lastName: "",
    middleName: "",
    email: "",
    phone: "",
    gender: "",
    city: "",
    photoUrl: "",
    organizationName: "",
    organizationType: "",
    bin: "",
    iin: "",
  };
}

export function useSubscriptionForm() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user } = useUserAuth();

  const [form, setForm] = useState<LegalStatusFormState>(emptyForm);
  const [countryCode, setCountryCode] = useState("");
  const [selectedClubId, setSelectedClubId] = useState("");
  const [plan, setPlan] = useState<SubscriptionPlan | "">("");
  const [planInitialized, setPlanInitialized] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [prefilled, setPrefilled] = useState(false);

  const trialAvailable = !user?.subscription;
  const [meSettings, setMeSettings] = useState<UserMeSettings | null>(null);
  const [meSettingsLoaded, setMeSettingsLoaded] = useState(false);

  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [clubsLoading, setClubsLoading] = useState(true);
  const [clubsError, setClubsError] = useState<string | null>(null);

  const [countries, setCountries] = useState<LabeledOption[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [cities, setCities] = useState<LabeledOption[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setClubsLoading(true);
      setClubsError(null);
      try {
        const data = await clubService.getAll();
        if (!cancelled) setClubs(data);
      } catch (err) {
        if (!cancelled) setClubsError(getUserErrorMessage(err, "Не удалось загрузить список клубов."));
      } finally {
        if (!cancelled) setClubsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setCountriesLoading(true);
      setCountriesError(null);
      try {
        const data = await geoService.getCountries();
        if (!cancelled) setCountries(data.map((c) => ({ value: c.code, label: c.name })));
      } catch (err) {
        if (!cancelled) setCountriesError(getUserErrorMessage(err, "Не удалось загрузить список стран."));
      } finally {
        if (!cancelled) setCountriesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!countryCode) {
      setCities([]);
      setCitiesError(null);
      setCitiesLoading(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      setCitiesLoading(true);
      setCitiesError(null);
      try {
        const data = await geoService.getCities(countryCode);
        if (!cancelled) setCities(data.map((city) => ({ value: city, label: city })));
      } catch (err) {
        if (!cancelled) setCitiesError(getUserErrorMessage(err, "Не удалось загрузить города."));
      } finally {
        if (!cancelled) setCitiesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [countryCode]);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    void (async () => {
      try {
        const settings = await userService.getMeSettings();
        if (!cancelled) setMeSettings(settings);
      } catch {
        if (!cancelled) setMeSettings(null);
      } finally {
        if (!cancelled) setMeSettingsLoaded(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  // Префилл из текущего пользователя (email/телефон — из /users/me/settings).
  useEffect(() => {
    if (prefilled || !user || !meSettingsLoaded) return;
    setForm((prev) => ({
      ...prev,
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      middleName: user.middleName ?? "",
      email: meSettings?.email ?? user.email ?? "",
      phone: meSettings?.phone ?? user.phone ?? "",
      gender: user.gender ?? "",
      city: user.city ?? "",
    }));
    setPrefilled(true);
  }, [prefilled, user, meSettings, meSettingsLoaded]);

  // Подобрать код страны по названию из профиля, когда страны загрузились.
  useEffect(() => {
    if (countryCode || !user || countries.length === 0) return;
    const target = (user.country ?? "").trim().toLowerCase();
    if (!target) return;
    const matched = countries.find((c) => c.label.trim().toLowerCase() === target);
    if (matched) setCountryCode(matched.value);
  }, [countryCode, user, countries]);

  // Предвыбор способа оформления из ссылки профиля (?plan=trial|paid).
  useEffect(() => {
    if (planInitialized || !user) return;
    const requested = new URLSearchParams(window.location.search).get("plan");
    if (requested === "trial" && trialAvailable) {
      setPlan("trial");
    } else if (requested === "paid") {
      setPlan("paid");
    }
    setPlanInitialized(true);
  }, [planInitialized, user, trialAvailable]);

  const patchForm = useCallback((patch: Partial<LegalStatusFormState>) => {
    setForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const onOrganizationTypeChange = useCallback((value: string) => {
    setForm((prev) => ({
      ...prev,
      organizationType: value as LegalStatusFormState["organizationType"],
      bin: "",
      iin: "",
    }));
  }, []);

  const onCountryChange = useCallback((code: string) => {
    setCountryCode(code);
    setForm((prev) => ({ ...prev, city: "" }));
  }, []);

  const clubItems = useMemo(
    () => [
      ...CLUB_SELECT_PREFIX,
      ...clubs.map((club) => ({ value: club.id.toString(), label: club.name })),
    ],
    [clubs],
  );

  const canSubmit = useMemo(
    () =>
      (plan === "trial" || plan === "paid") &&
      form.firstName.trim().length > 0 &&
      form.lastName.trim().length > 0 &&
      (form.email.trim() === "" || isValidEmail(form.email)) &&
      isValidContactPhone(form.phone) &&
      (form.gender === "male" || form.gender === "female") &&
      countryCode.trim().length > 0 &&
      form.city.trim().length > 0 &&
      form.organizationName.trim().length > 0 &&
      (form.organizationType === "too" || form.organizationType === "ip") &&
      (form.organizationType === "too"
        ? /^\d{12}$/.test(form.bin)
        : /^\d{12}$/.test(form.iin)),
    [form, countryCode, plan],
  );

  const submit = useCallback(async () => {
    if (!canSubmit) {
      showToast({
        variant: "error",
        title: "Проверьте форму",
        message: "Заполните поля для оформления подписки корректно.",
      });
      return;
    }
    setIsSubmitting(true);
    try {
      const organizationCode =
        form.organizationType === "too" ? form.bin.trim() : form.iin.trim();

      const clubIdParsed =
        selectedClubId &&
        selectedClubId !== "none" &&
        selectedClubId !== "not_found" &&
        /^\d+$/.test(selectedClubId)
          ? Number(selectedClubId)
          : undefined;

      await userService.submitJuridicalApplication({
        organizationName: form.organizationName.trim(),
        organizationType: form.organizationType as "too" | "ip",
        organizationCode,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        middleName: form.middleName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        gender: form.gender,
        city: form.city.trim(),
        countryCode: countryCode.trim(),
        plan: plan as SubscriptionPlan,
        ...(clubIdParsed !== undefined ? { clubId: clubIdParsed } : {}),
      });

      setSubmitted(true);
      showToast({
        variant: "success",
        title: "Заявка отправлена",
        message: "Заявка на подписку передана на проверку.",
      });
    } catch (err) {
      showToast({
        variant: "error",
        title: "Ошибка",
        message: getUserErrorMessage(err, "Не удалось отправить заявку на подписку."),
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [canSubmit, form, selectedClubId, countryCode, plan, showToast]);

  const cancel = useCallback(() => {
    router.push("/profile");
  }, [router]);

  return {
    form,
    patchForm,
    onOrganizationTypeChange,
    countryCode,
    onCountryChange,
    countries,
    cities,
    countriesLoading,
    countriesError,
    citiesLoading,
    citiesError,
    clubItems,
    clubsLoading,
    clubsError,
    selectedClubId,
    setSelectedClubId,
    plan,
    setPlan,
    trialAvailable,
    canSubmit,
    isSubmitting,
    submitted,
    submit,
    cancel,
  };
}
