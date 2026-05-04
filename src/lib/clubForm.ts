import type {
  Club,
  CreateClubBranchRequest,
  UpdateClubRequest,
} from "@/types/club";
import type { Country } from "@/types/geo";
import { formatPhoneNumber, isValidContactPhone } from "@/utils/contactPhone";

export type ClubFormSubmitMeta = {
  initialBranches?: CreateClubBranchRequest[];
};

export type BranchDraft = {
  key: string;
  city: string;
  address: string;
  contactPhone: string;
};

export type FieldInvalid = {
  name: boolean;
  description: boolean;
  country: boolean;
  city: boolean;
  address: boolean;
  latitude: boolean;
  longitude: boolean;
  contactPhone: boolean;
  photoUrl: boolean;
};

export type GeoOption = { value: string; label: string };

export function newBranchDraft(): BranchDraft {
  const key =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
  return { key, city: "", address: "", contactPhone: "" };
}

export function emptyFormState() {
  return {
    name: "",
    description: "",
    country: "",
    countryCode: "",
    city: "",
    address: "",
    latitude: "",
    longitude: "",
    contactPhone: "",
    photoUrl: "",
  };
}

export function stateFromInitial(initial: Club | UpdateClubRequest) {
  const withCountryCode = initial as { countryCode?: string };

  return {
    name: initial.name ?? "",
    description: initial.description ?? "",
    country: initial.country ?? "",
    countryCode: withCountryCode.countryCode ?? "",
    city: initial.city ?? "",
    address: initial.address ?? "",
    latitude:
      initial.latitude !== undefined && initial.latitude !== null
        ? String(initial.latitude)
        : "",
    longitude:
      initial.longitude !== undefined && initial.longitude !== null
        ? String(initial.longitude)
        : "",
    contactPhone: initial.contactPhone?.trim() ?? "",
    photoUrl: initial.photoUrl?.trim() ?? "",
  };
}

export type FormStringsState = ReturnType<typeof stateFromInitial>;

export function normalizeCoordString(s: string): number | null {
  const t = s.trim();
  if (!t) return null;
  const n = Number(t.replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

export function countriesToOptions(countries: Country[]): GeoOption[] {
  return countries.map((c) => ({ value: c.code, label: c.name }));
}

export function citiesToOptions(cities: string[]): GeoOption[] {
  return cities.map((city) => ({ value: city, label: city }));
}

export function buildClubUpdateDiff(
  baseline: FormStringsState,
  state: {
    name: string;
    description: string;
    country: string;
    countryCode: string;
    city: string;
    address: string;
    latitude: string;
    longitude: string;
    contactPhone: string;
  },
  nextPhotoUrl: string,
  showPhotoUrlField: boolean,
): UpdateClubRequest {
  const changes: UpdateClubRequest = {};

  if (state.name.trim() !== baseline.name.trim()) changes.name = state.name.trim();
  if (state.description.trim() !== baseline.description.trim()) {
    changes.description = state.description.trim();
  }
  if (state.country.trim() !== baseline.country.trim()) {
    changes.countryCode = state.countryCode.trim();
  }
  if (state.city.trim() !== baseline.city.trim()) changes.city = state.city.trim();
  if (state.address.trim() !== baseline.address.trim()) changes.address = state.address.trim();

  if (state.contactPhone.trim() !== baseline.contactPhone.trim()) {
    changes.contactPhone = state.contactPhone.trim();
  }

  if (showPhotoUrlField) {
    const next = nextPhotoUrl.trim();
    const prev = baseline.photoUrl?.trim() ?? "";
    if (next !== prev) changes.photoUrl = next || undefined;
  }

  const addrChanged =
    changes.countryCode !== undefined || changes.city !== undefined || changes.address !== undefined;

  if (addrChanged) {
    return changes;
  }

  const latN = normalizeCoordString(state.latitude);
  const lonN = normalizeCoordString(state.longitude);
  const baseLat = normalizeCoordString(baseline.latitude);
  const baseLon = normalizeCoordString(baseline.longitude);

  const hasCoords = latN !== null && lonN !== null;
  if (!hasCoords) {
    return changes;
  }

  const coordsChanged =
    baseLat === null || baseLon === null || latN !== baseLat || lonN !== baseLon;
  if (coordsChanged) {
    changes.latitude = latN;
    changes.longitude = lonN;
  }

  return changes;
}

export function computeFieldInvalid(params: {
  name: string;
  description: string;
  country: string;
  city: string;
  address: string;
  latitude: string;
  longitude: string;
  contactPhone: string;
  uploadedPhoto: string | null;
  isCreateMode: boolean;
  addressChangedFromBaseline: boolean;
}): FieldInvalid {
  const latN = Number(params.latitude.replace(",", "."));
  const lonN = Number(params.longitude.replace(",", "."));
  const phone = params.contactPhone.trim();
  const photo = params.uploadedPhoto?.trim() || "";

  let photoInvalid = false;
  if (photo) {
    if (photo.startsWith("data:")) {
      photoInvalid = false;
    } else {
      try {
        const parsed = new URL(photo);
        photoInvalid = parsed.protocol !== "http:" && parsed.protocol !== "https:";
      } catch {
        photoInvalid = true;
      }
    }
  }

  const enforceCoordRules = params.isCreateMode || !params.addressChangedFromBaseline;
  const latEmpty = !params.latitude.trim();
  const lonEmpty = !params.longitude.trim();
  let latitudeInvalid = false;
  let longitudeInvalid = false;

  if (enforceCoordRules) {
    if (latEmpty !== lonEmpty) {
      latitudeInvalid = true;
      longitudeInvalid = true;
    } else if (!latEmpty && !lonEmpty) {
      latitudeInvalid = !Number.isFinite(latN) || latN < -90 || latN > 90;
      longitudeInvalid = !Number.isFinite(lonN) || lonN < -180 || lonN > 180;
    }
  }

  return {
    name: !params.name.trim(),
    description: !params.description.trim(),
    country: !params.country.trim(),
    city: !params.city.trim(),
    address: !params.address.trim(),
    latitude: latitudeInvalid,
    longitude: longitudeInvalid,
    contactPhone: !phone || !isValidContactPhone(phone),
    photoUrl: photoInvalid,
  };
}

export function getValidationMessage(
  invalid: FieldInvalid,
  latitude: string,
  longitude: string,
): string {
  if (invalid.name) return "Укажите название клуба.";
  if (invalid.description) return "Добавьте описание клуба.";
  if (invalid.country) return "Укажите страну.";
  if (invalid.city) return "Укажите город.";
  if (invalid.address) return "Укажите адрес клуба.";
  if (invalid.latitude || invalid.longitude) {
    if (!latitude.trim() && !longitude.trim()) {
      return "Укажите обе координаты для ручной точки или оставьте оба поля пустыми для геокодинга по адресу.";
    }
    if (!latitude.trim() || !longitude.trim()) {
      return "Укажите и широту, и долготу, либо очистите оба поля.";
    }
    return "Широта и долгота должны быть числами в допустимых диапазонах.";
  }
  if (invalid.contactPhone) return "Введите корректный контактный телефон.";
  if (invalid.photoUrl) return "Фото должно быть валидным изображением.";
  return "Проверьте заполнение формы.";
}

export function buildBranchesPayload(drafts: BranchDraft[]): CreateClubBranchRequest[] {
  return drafts
    .map((d) => {
      const city = d.city.trim();
      const address = d.address.trim();
      const phone = d.contactPhone.trim();
      const row: CreateClubBranchRequest = { city, address };
      if (phone) row.contactPhone = formatPhoneNumber(phone);
      return row;
    })
    .filter((b) => b.city.length > 0 && b.address.length > 0);
}

export function geoOptionKey(item: GeoOption): string {
  return item.value;
}

export function geoOptionLabel(item: GeoOption): string {
  return item.label;
}
