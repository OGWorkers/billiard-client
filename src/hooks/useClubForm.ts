import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
} from "react";
import type { CreateClubRequest, UpdateClubRequest, Club } from "@/types/club";
import { uploadService } from "@/services/uploadService";
import { geoService } from "@/services/geoService";
import { formatPhoneNumber } from "@/utils/contactPhone";
import {
  type BranchDraft,
  type FormStringsState,
  type ClubFormSubmitMeta,
  type FieldInvalid,
  type GeoOption,
  buildClubUpdateDiff,
  buildBranchesPayload,
  citiesToOptions,
  computeFieldInvalid,
  countriesToOptions,
  emptyFormState,
  getValidationMessage,
  newBranchDraft,
  normalizeCoordString,
  stateFromInitial,
} from "@/lib/clubForm";
import { getUserErrorMessage } from "@/utils/userError";

type OnSubmitCreate = (payload: CreateClubRequest, meta?: ClubFormSubmitMeta) => Promise<void> | void;
type OnSubmitUpdate = (payload: UpdateClubRequest, meta?: ClubFormSubmitMeta) => Promise<void> | void;

type UseClubFormOptions = {
  initialData: Club | UpdateClubRequest | undefined;
  showPhotoUrlField: boolean;
  allowBranchesOnCreate: boolean;
  onValidationError?: (message: string) => void;
} & (
  | { isCreate: true; onSubmit: OnSubmitCreate }
  | { isCreate: false; onSubmit: OnSubmitUpdate }
);

export function useClubForm({
  initialData,
  onSubmit,
  onValidationError,
  showPhotoUrlField,
  allowBranchesOnCreate,
  isCreate,
}: UseClubFormOptions) {
  const isCreateMode = isCreate;
  const initial = useMemo(
    () => (initialData ? stateFromInitial(initialData) : emptyFormState()),
    [initialData],
  );

  const baseline = useMemo((): FormStringsState | null => {
    if (!initialData) return null;
    return stateFromInitial(initialData);
  }, [initialData]);

  const [name, setName] = useState(initial.name);
  const [description, setDescription] = useState(initial.description);
  const [country, setCountry] = useState(initial.country);
  const [city, setCity] = useState(initial.city);
  const [address, setAddress] = useState(initial.address);
  const [latitude] = useState(initial.latitude);
  const [longitude] = useState(initial.longitude);
  const [contactPhone, setContactPhone] = useState(initial.contactPhone);
  const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(initial.photoUrl || null);
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [countryCode, setCountryCode] = useState(initial.countryCode);
  const [countries, setCountries] = useState<GeoOption[]>([]);
  const [countriesLoading, setCountriesLoading] = useState(true);
  const [countriesError, setCountriesError] = useState<string | null>(null);
  const [cities, setCities] = useState<GeoOption[]>([]);
  const [citiesLoading, setCitiesLoading] = useState(false);
  const [citiesError, setCitiesError] = useState<string | null>(null);
  const [branchDrafts, setBranchDrafts] = useState<BranchDraft[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadCountries() {
      setCountriesLoading(true);
      setCountriesError(null);
      try {
        const data = await geoService.getCountries();
        if (cancelled) return;
        setCountries(countriesToOptions(data));
      } catch {
        if (!cancelled) {
          setCountriesError("Не удалось загрузить список стран. Попробуйте обновить страницу.");
          setCountries([]);
        }
      } finally {
        if (!cancelled) setCountriesLoading(false);
      }
    }

    void loadCountries();
    return () => {
      cancelled = true;
    };
  }, []);

  const effectiveCountryCode = useMemo(() => {
    const selected = countryCode.trim();
    if (selected) return selected;

    const normalizedCountry = country.trim().toLowerCase();
    if (!normalizedCountry || countries.length === 0) return "";

    const matched = countries.find(
      (item) => item.label.trim().toLowerCase() === normalizedCountry,
    );
    return matched?.value ?? "";
  }, [countries, country, countryCode]);

  useEffect(() => {
    let cancelled = false;

    if (!effectiveCountryCode) {
      setCities([]);
      setCitiesLoading(false);
      setCitiesError(null);
      return;
    }

    async function loadCities() {
      setCitiesLoading(true);
      setCitiesError(null);
      try {
        const data = await geoService.getCities(effectiveCountryCode);
        if (cancelled) return;
        setCities(citiesToOptions(data));
      } catch {
        if (!cancelled) {
          setCitiesError("Не удалось загрузить города. Можно ввести название вручную.");
          setCities([]);
        }
      } finally {
        if (!cancelled) setCitiesLoading(false);
      }
    }

    void loadCities();
    return () => {
      cancelled = true;
    };
  }, [effectiveCountryCode]);

  const extraBranchCityItems = useMemo(() => {
    const base = cities.map((c) => ({ ...c }));
    const seen = new Set(base.map((x) => x.value));
    for (const d of branchDrafts) {
      const v = d.city.trim();
      if (v && !seen.has(v)) {
        seen.add(v);
        base.unshift({ value: v, label: v });
      }
    }
    return base;
  }, [cities, branchDrafts]);

  const addressChangedFromBaseline = useMemo(() => {
    if (!baseline) return false;
    return (
      country.trim() !== baseline.country.trim() ||
      city.trim() !== baseline.city.trim() ||
      address.trim() !== baseline.address.trim()
    );
  }, [baseline, country, city, address]);

  const invalid = useMemo((): FieldInvalid => {
    return computeFieldInvalid({
      name,
      description,
      country,
      city,
      address,
      latitude,
      longitude,
      contactPhone,
      uploadedPhoto,
      isCreateMode,
      addressChangedFromBaseline,
    });
  }, [
    name,
    description,
    country,
    city,
    address,
    latitude,
    longitude,
    contactPhone,
    uploadedPhoto,
    isCreateMode,
    addressChangedFromBaseline,
  ]);

  const showValidation = submitAttempted;

  useEffect(() => {
    setValidationError(null);
  }, [
    name,
    description,
    country,
    city,
    address,
    contactPhone,
    uploadedPhoto,
    countryCode,
    effectiveCountryCode,
    branchDrafts,
  ]);

  const patchBranch = useCallback((key: string, patch: Partial<BranchDraft>) => {
    setBranchDrafts((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  }, []);

  const removeBranch = useCallback((key: string) => {
    setBranchDrafts((rows) => rows.filter((r) => r.key !== key));
  }, []);

  const addBranch = useCallback(() => {
    setBranchDrafts((rows) => [...rows, newBranchDraft()]);
  }, []);

  const onCountryComboChange = useCallback((key: string, value: string) => {
    setCountryCode(key);
    setCountry(value);
    setCity("");
  }, []);

  const onCityComboChange = useCallback((_key: string, value: string) => {
    setCity(value);
  }, []);

  const onDescriptionChange = useCallback((event: ChangeEvent<HTMLTextAreaElement>) => {
    setDescription(event.target.value);
  }, []);

  const onContactPhoneChange = useCallback((value: string) => {
    setContactPhone(formatPhoneNumber(value));
  }, []);

  const onPhotoFileChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      setUploadedPhoto(result);
    };
    reader.readAsDataURL(file);
  }, []);

  const clearPhoto = useCallback(() => {
    setUploadedPhoto(null);
  }, []);

  const handleSubmit = useCallback(async () => {
    setSubmitAttempted(true);
    if (Object.values(invalid).some(Boolean)) {
      const message = getValidationMessage(invalid, latitude, longitude);
      setValidationError(message);
      onValidationError?.(message);
      return;
    }
    setValidationError(null);

    setIsSubmitting(true);
    try {
      const uploadedClubPhotoUrl =
        showPhotoUrlField && uploadedPhoto?.trim()
          ? (await uploadService.resolveImageSourcesToUrls("clubs", [uploadedPhoto.trim()]))[0]
          : "";

      if (isCreateMode) {
        const latN = normalizeCoordString(latitude);
        const lonN = normalizeCoordString(longitude);
        const selectedCountryCode = effectiveCountryCode.trim();
        if (!selectedCountryCode) {
          const message = "Укажите страну.";
          setValidationError(message);
          onValidationError?.(message);
          return;
        }

        const payload: CreateClubRequest = {
          name: name.trim(),
          description: description.trim(),
          countryCode: selectedCountryCode,
          city: city.trim(),
          address: address.trim(),
          contactPhone: contactPhone.trim(),
          ...(showPhotoUrlField ? { photoUrl: uploadedClubPhotoUrl } : {}),
        };
        if (latN !== null && lonN !== null) {
          payload.latitude = latN;
          payload.longitude = lonN;
        }
        const branchesPayload = buildBranchesPayload(branchDrafts);
        if (allowBranchesOnCreate && branchesPayload.length > 0) {
          payload.branches = branchesPayload;
        }
        await (onSubmit as OnSubmitCreate)(
          payload,
          allowBranchesOnCreate ? { initialBranches: branchesPayload } : undefined,
        );
        return;
      }

      if (!baseline) return;

      const isCountryChanged = country.trim() !== baseline.country.trim();
      if (isCountryChanged && !effectiveCountryCode.trim()) {
        const message = "Укажите страну.";
        setValidationError(message);
        onValidationError?.(message);
        return;
      }

      const diff = buildClubUpdateDiff(
        baseline,
        {
          name,
          description,
          country,
          countryCode: effectiveCountryCode,
          city,
          address,
          latitude,
          longitude,
          contactPhone,
        },
        uploadedClubPhotoUrl ?? "",
        showPhotoUrlField,
      );

      if (Object.keys(diff).length === 0) {
        const message = "Нет изменений для сохранения.";
        setValidationError(message);
        onValidationError?.(message);
        return;
      }

      await (onSubmit as OnSubmitUpdate)(diff, undefined);
    } catch (err) {
      const message = getUserErrorMessage(
        err,
        "Не удалось выполнить операцию. Попробуйте снова.",
      );
      setValidationError(message);
      onValidationError?.(message);
    } finally {
      setIsSubmitting(false);
    }
  }, [
    invalid,
    latitude,
    longitude,
    showPhotoUrlField,
    uploadedPhoto,
    isCreateMode,
    effectiveCountryCode,
    name,
    description,
    country,
    city,
    address,
    contactPhone,
    branchDrafts,
    allowBranchesOnCreate,
    baseline,
    onSubmit,
    onValidationError,
  ]);

  const geoEmptyCountries =
    !countriesLoading && !countriesError && countries.length === 0;
  const geoEmptyCities =
    !!effectiveCountryCode &&
    !citiesLoading &&
    !citiesError &&
    cities.length === 0;

  return {
    name,
    setName,
    description,
    country,
    city,
    address,
    setAddress,
    contactPhone,
    uploadedPhoto,
    countries,
    cities,
    countriesLoading,
    countriesError,
    citiesLoading,
    citiesError,
    geoEmptyCountries,
    geoEmptyCities,
    effectiveCountryCode,
    branchDrafts,
    extraBranchCityItems,
    invalid,
    showValidation,
    validationError,
    isCreateMode,
    allowBranchesOnCreate,
    showPhotoUrlField,
    handleSubmit,
    isSubmitting,
    patchBranch,
    removeBranch,
    addBranch,
    onCountryComboChange,
    onCityComboChange,
    onDescriptionChange,
    onContactPhoneChange,
    onPhotoFileChange,
    clearPhoto,
  };
}
