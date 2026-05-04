"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast/ToastProvider";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useUserAuth } from "@/hooks/useUserAuth";
import { authService } from "@/services/authService";
import { clubService } from "@/services/clubService";
import { geoService } from "@/services/geoService";
import { uploadService } from "@/services/uploadService";
import { userService } from "@/services/userService";
import type { ClubListItem } from "@/types/club";
import type { LegalStatusFormState } from "@/types/profileLegalApplicationForm";
import type { User, UserMeSettings, UserUpdateRequest } from "@/types/user";
import { isValidContactPhone } from "@/utils/contactPhone";
import { isValidEmail } from "@/utils/email";
import type { LabeledOption } from "@/utils/labeledOption";
import { getUserErrorMessage } from "@/utils/userError";

type PasswordFormState = {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
};

function buildLegalFormFromUser(
  current: User,
  meSettings: UserMeSettings | null,
): LegalStatusFormState {
  return {
    firstName: current.firstName ?? "",
    lastName: current.lastName ?? "",
    middleName: current.middleName ?? "",
    email: meSettings?.email ?? current.email ?? "",
    phone: meSettings?.phone ?? current.phone ?? "",
    gender: current.gender ?? "",
    city: current.city ?? "",
    photoUrl: current.photoUrl ?? "",
    organizationName: "",
    organizationType: "",
    bin: "",
    iin: "",
  };
}

const CLUB_SELECT_PREFIX: LabeledOption[] = [
  { value: "none", label: "Не являюсь руководителем клуба" },
  { value: "not_found", label: "Моего клуба нет в списке" },
];

export function useProfileUpdatePage() {
  const router = useRouter();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const { setUser } = useUserAuth();
  const { showToast } = useToast();

  const [status, setStatus] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLegalStatusRequestMode, setIsLegalStatusRequestMode] = useState(false);
  const [uploadedPhotoDataUrl, setUploadedPhotoDataUrl] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState<PasswordFormState>({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const passwordFormRef = useRef(passwordForm);
  passwordFormRef.current = passwordForm;
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [isPasswordSubmitting, setIsPasswordSubmitting] = useState(false);
  const [legalStatusForm, setLegalStatusForm] = useState<LegalStatusFormState>(
    () => ({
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
    }),
  );

  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [clubsLoading, setClubsLoading] = useState(true);
  const [clubsError, setClubsError] = useState<string | null>(null);
  const [selectedClubId, setSelectedClubId] = useState("");

  const [legalCountryCode, setLegalCountryCode] = useState("");
  const [legalCountries, setLegalCountries] = useState<LabeledOption[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [legalCities, setLegalCities] = useState<LabeledOption[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);

  const [meSettings, setMeSettings] = useState<UserMeSettings | null>(null);
  const [meSettingsError, setMeSettingsError] = useState<string | null>(null);
  const [privacySaving, setPrivacySaving] = useState<
    "showEmail" | "showPhoneNumber" | null
  >(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      setClubsLoading(true);
      setClubsError(null);
      try {
        const data = await clubService.getAll();
        if (!cancelled) setClubs(data);
      } catch (err: unknown) {
        if (!cancelled) {
          setClubs([]);
          setClubsError(
            getUserErrorMessage(err, "Не удалось загрузить список клубов."),
          );
        }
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
        if (!cancelled) {
          setLegalCountries(data.map((c) => ({ value: c.code, label: c.name })));
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setLegalCountries([]);
          setCountriesError(
            getUserErrorMessage(err, "Не удалось загрузить список стран."),
          );
        }
      } finally {
        if (!cancelled) setCountriesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!legalCountryCode) {
      setLegalCities([]);
      setCitiesError(null);
      setCitiesLoading(false);
      return;
    }
    let cancelled = false;
    void (async () => {
      setCitiesLoading(true);
      setCitiesError(null);
      try {
        const data = await geoService.getCities(legalCountryCode);
        if (!cancelled) {
          setLegalCities(data.map((city) => ({ value: city, label: city })));
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setLegalCities([]);
          setCitiesError(getUserErrorMessage(err, "Не удалось загрузить города."));
        }
      } finally {
        if (!cancelled) setCitiesLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [legalCountryCode]);

  useEffect(() => {
    if (!isLegalStatusRequestMode || !user || legalCountries.length === 0) return;
    const raw = (user.country ?? "").trim();
    const lower = raw.toLowerCase();
    const matched =
      legalCountries.find((c) => c.label.trim().toLowerCase() === lower) ??
      legalCountries.find((c) => c.value.trim().toLowerCase() === lower);
    setLegalCountryCode(matched?.value ?? "");
  }, [isLegalStatusRequestMode, user, legalCountries]);

  useEffect(() => {
    if (!isAuthorized || user?.id == null) return;
    let cancelled = false;
    void (async () => {
      setMeSettingsError(null);
      try {
        const settings = await userService.getMeSettings();
        if (!cancelled) {
          setMeSettings(settings);
          setMeSettingsError(null);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setMeSettings(null);
          setMeSettingsError(
            getUserErrorMessage(err, "Не удалось загрузить настройки контактов."),
          );
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthorized, user?.id]);

  useEffect(() => {
    if (!isLegalStatusRequestMode || !user) return;
    setLegalStatusForm(buildLegalFormFromUser(user, meSettings));
  }, [isLegalStatusRequestMode, user, meSettings]);

  const initialData = useMemo<UserUpdateRequest>(
    () => ({
      firstName: user?.firstName ?? "",
      lastName: user?.lastName ?? "",
      middleName: user?.middleName ?? "",
      email: meSettings?.email ?? user?.email ?? "",
      phone: meSettings?.phone ?? user?.phone ?? "",
      gender: user?.gender ?? "",
      country: user?.country ?? "",
      city: user?.city ?? "",
      photoUrl: user?.photoUrl ?? "",
    }),
    [user, meSettings],
  );

  const clubItems = useMemo<LabeledOption[]>(
    () => [
      ...CLUB_SELECT_PREFIX,
      ...clubs.map((club) => ({
        value: club.id.toString(),
        label: club.name,
      })),
    ],
    [clubs],
  );

  const canSubmitLegalStatusRequest = useMemo(
    () =>
      legalStatusForm.firstName.trim().length > 0 &&
      legalStatusForm.lastName.trim().length > 0 &&
      (legalStatusForm.email.trim() === "" ||
        isValidEmail(legalStatusForm.email)) &&
      isValidContactPhone(legalStatusForm.phone) &&
      (legalStatusForm.gender === "male" || legalStatusForm.gender === "female") &&
      legalCountryCode.trim().length > 0 &&
      legalStatusForm.city.trim().length > 0 &&
      legalStatusForm.organizationName.trim().length > 0 &&
      (legalStatusForm.organizationType === "too" ||
        legalStatusForm.organizationType === "ip") &&
      (legalStatusForm.organizationType === "too"
        ? /^\d{12}$/.test(legalStatusForm.bin)
        : /^\d{12}$/.test(legalStatusForm.iin)),
    [legalStatusForm, legalCountryCode],
  );

  const canSubmitPassword =
    passwordForm.oldPassword.trim().length > 0 &&
    passwordForm.newPassword.trim().length >= 8 &&
    passwordForm.newPassword === passwordForm.confirmPassword;

  const handlePrivacyToggle = useCallback(
    async (field: "showEmail" | "showPhoneNumber", checked: boolean) => {
      if (!meSettings) return;
      setPrivacySaving(field);
      try {
        const updated =
          field === "showEmail"
            ? await userService.patchMeSettings({ showEmail: checked })
            : await userService.patchMeSettings({ showPhoneNumber: checked });
        setMeSettings(updated);
        const refreshed = await authService.me();
        setUser(refreshed);
        showToast({
          variant: "success",
          title: "Настройки контактов обновлены",
          message:
            field === "showEmail"
              ? checked
                ? "Email будет виден в публичном профиле."
                : "Email скрыт из публичного профиля."
              : checked
                ? "Телефон будет виден в публичном профиле."
                : "Телефон скрыт из публичного профиля.",
        });
      } catch (err: unknown) {
        showToast({
          variant: "error",
          title: "Не удалось сохранить",
          message: getUserErrorMessage(
            err,
            "Проверьте подключение и попробуйте снова.",
          ),
        });
      } finally {
        setPrivacySaving(null);
      }
    },
    [meSettings, setUser, showToast],
  );

  const patchLegalForm = useCallback((patch: Partial<LegalStatusFormState>) => {
    setLegalStatusForm((prev) => ({ ...prev, ...patch }));
  }, []);

  const onLegalOrganizationTypeChange = useCallback((value: string) => {
    setLegalStatusForm((prev) => ({
      ...prev,
      organizationType: value,
      bin: "",
      iin: "",
    }));
  }, []);

  const onLegalCountryChange = useCallback((code: string) => {
    setLegalCountryCode(code);
    setLegalStatusForm((prev) => ({ ...prev, city: "" }));
  }, []);

  const handleSave = useCallback(
    async (payload: UserUpdateRequest) => {
      setStatus(null);
      setSaveError(null);
      setIsSubmitting(true);

      try {
        const avatarUrl = uploadedPhotoDataUrl
          ? (
              await uploadService.resolveImageSourcesToUrls("users", [
                uploadedPhotoDataUrl,
              ])
            )[0]
          : payload.photoUrl;

        const savePayload: UserUpdateRequest = {
          ...payload,
          photoUrl: avatarUrl,
        };
        const updatedUser = await userService.updateMe(savePayload);

        setUser(updatedUser);
        try {
          const settings = await userService.getMeSettings();
          setMeSettings(settings);
          setMeSettingsError(null);
        } catch {
        }
        setStatus("Профиль успешно сохранён.");
        showToast({
          variant: "success",
          title: "Профиль обновлен",
          message: "Изменения успешно сохранены.",
        });

        window.setTimeout(() => {
          router.push("/profile");
        }, 1000);
      } catch (err: unknown) {
        const message = getUserErrorMessage(
          err,
          "Не удалось сохранить профиль. Проверьте поля формы и попробуйте снова.",
        );
        setSaveError(message);
        showToast({
          variant: "error",
          title: "Не удалось сохранить профиль",
          message,
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [uploadedPhotoDataUrl, setUser, showToast, router],
  );

  const handleChangePassword = useCallback(async () => {
    const form = passwordFormRef.current;
    setPasswordError(null);
    if (form.oldPassword.trim().length === 0) {
      setPasswordError("Введите текущий пароль.");
      return;
    }
    if (form.newPassword.trim().length < 8) {
      setPasswordError("Новый пароль должен содержать минимум 8 символов.");
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      setPasswordError("Подтверждение пароля не совпадает.");
      return;
    }

    setIsPasswordSubmitting(true);
    try {
      await authService.changePass({
        oldPassword: form.oldPassword,
        newPassword: form.newPassword,
      });
      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      showToast({
        variant: "success",
        title: "Пароль обновлен",
        message: "Новый пароль успешно сохранен.",
      });
    } catch (err: unknown) {
      const message = getUserErrorMessage(
        err,
        "Не удалось изменить пароль. Проверьте текущий пароль и попробуйте снова.",
      );
      setPasswordError(message);
      showToast({
        variant: "error",
        title: "Ошибка смены пароля",
        message,
      });
    } finally {
      setIsPasswordSubmitting(false);
    }
  }, [showToast]);

  const handleSubmitLegalStatusRequest = useCallback(async () => {
    setStatus(null);
    setSaveError(null);
    setIsSubmitting(true);
    try {
      if (!canSubmitLegalStatusRequest) {
        setSaveError("Заполните поля формы для юридического лица корректно.");
        return;
      }
      const organizationCode =
        legalStatusForm.organizationType === "too"
          ? legalStatusForm.bin.trim()
          : legalStatusForm.iin.trim();

      const clubIdParsed =
        selectedClubId &&
        selectedClubId !== "none" &&
        selectedClubId !== "not_found" &&
        /^\d+$/.test(selectedClubId)
          ? Number(selectedClubId)
          : undefined;

      await userService.submitJuridicalApplication({
        organizationName: legalStatusForm.organizationName.trim(),
        organizationType: legalStatusForm.organizationType as "too" | "ip",
        organizationCode,
        firstName: legalStatusForm.firstName.trim(),
        lastName: legalStatusForm.lastName.trim(),
        middleName: legalStatusForm.middleName.trim(),
        email: legalStatusForm.email.trim(),
        phone: legalStatusForm.phone.trim(),
        gender: legalStatusForm.gender,
        city: legalStatusForm.city.trim(),
        countryCode: legalCountryCode.trim(),
        ...(clubIdParsed !== undefined ? { clubId: clubIdParsed } : {}),
      });

      setStatus("Заявка на изменение статуса отправлена на проверку.");
      showToast({
        variant: "success",
        title: "Заявка отправлена",
        message:
          "Заявка на смену статуса на юридическое лицо передана на проверку.",
      });
      setIsLegalStatusRequestMode(false);
    } catch (err: unknown) {
      const message = getUserErrorMessage(
        err,
        "Не удалось отправить заявку на смену статуса.",
      );
      setSaveError(message);
      showToast({
        variant: "error",
        title: "Ошибка отправки заявки",
        message,
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    canSubmitLegalStatusRequest,
    legalStatusForm,
    legalCountryCode,
    selectedClubId,
    showToast,
  ]);

  const onPasswordFieldChange = useCallback(
    (field: keyof PasswordFormState, value: string) => {
      setPasswordForm((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const onOldPasswordChange = useCallback(
    (value: string) => onPasswordFieldChange("oldPassword", value),
    [onPasswordFieldChange],
  );
  const onNewPasswordChange = useCallback(
    (value: string) => onPasswordFieldChange("newPassword", value),
    [onPasswordFieldChange],
  );
  const onConfirmPasswordChange = useCallback(
    (value: string) => onPasswordFieldChange("confirmPassword", value),
    [onPasswordFieldChange],
  );

  const onPhotoFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      setUploadedPhotoDataUrl(result);
    };
    reader.readAsDataURL(file);
  }, []);

  const goToProfile = useCallback(() => {
    router.push("/profile");
  }, [router]);

  const toggleLegalMode = useCallback(() => {
    setSaveError(null);
    setIsLegalStatusRequestMode((prev) => !prev);
  }, []);

  const exitLegalMode = useCallback(() => {
    setSaveError(null);
    setIsLegalStatusRequestMode(false);
  }, []);

  const onProfileValidationError = useCallback(
    (message: string) => {
      showToast({
        variant: "error",
        title: "Проверьте форму профиля",
        message,
      });
    },
    [showToast],
  );

  const editorFormKey = `${user?.id ?? "guest"}-${meSettings ? "me" : "load"}`;

  return {
    initialized,
    isAuthorized,
    user,
    status,
    saveError,
    isSubmitting,
    isLegalStatusRequestMode,
    uploadedPhotoDataUrl,
    initialData,
    editorFormKey,
    handleSave,
    meSettings,
    meSettingsError,
    privacySaving,
    handlePrivacyToggle,
    passwordForm,
    passwordError,
    isPasswordSubmitting,
    canSubmitPassword,
    onPasswordFieldChange,
    onOldPasswordChange,
    onNewPasswordChange,
    onConfirmPasswordChange,
    handleChangePassword,
    legalStatusForm,
    patchLegalForm,
    onLegalOrganizationTypeChange,
    onLegalCountryChange,
    legalCountryCode,
    legalCountries,
    legalCities,
    countriesLoading,
    countriesError,
    citiesLoading,
    citiesError,
    clubItems,
    clubsLoading,
    clubsError,
    selectedClubId,
    setSelectedClubId,
    handleSubmitLegalStatusRequest,
    toggleLegalMode,
    exitLegalMode,
    onPhotoFileChange,
    goToProfile,
    onProfileValidationError,
  };
}

export type { LegalStatusFormState } from "@/types/profileLegalApplicationForm";
