type ApiErrorPayload = {
  code?: unknown;
  message?: unknown;
  error?: unknown;
  errors?: unknown;
};

type ErrorLike = {
  message?: unknown;
  response?: {
    status?: unknown;
    data?: ApiErrorPayload;
  };
};

function toStringValue(value: unknown): string | null {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  return null;
}

function extractFromErrorsArray(errors: unknown): string | null {
  if (!Array.isArray(errors)) return null;
  for (const item of errors) {
    const direct = toStringValue(item);
    if (direct) return direct;

    if (item && typeof item === "object") {
      const record = item as Record<string, unknown>;
      const nestedMessage = toStringValue(record.message) ?? toStringValue(record.error);
      if (nestedMessage) return nestedMessage;
    }
  }
  return null;
}

const KNOWN_API_ERRORS: Record<string, string> = {
  "invalid credentials": "Неверный логин или пароль.",
  "invalid token": "Сессия истекла. Войдите снова.",
};

function localizeApiMessage(message: string, status: number | null): string {
  const normalized = message.trim().toLowerCase();
  if (KNOWN_API_ERRORS[normalized]) {
    return KNOWN_API_ERRORS[normalized];
  }
  if (status === 401) {
    return "Неверный логин или пароль.";
  }
  return message;
}

function mapByStatus(status: number | null, fallback: string): string {
  if (status == null) return fallback;
  if (status === 400 || status === 422) {
    return "Проверьте заполнение полей формы и попробуйте снова.";
  }
  if (status === 401) {
    return "Неверный логин или пароль.";
  }
  if (status === 403) {
    return "Недостаточно прав для выполнения этого действия.";
  }
  if (status === 404) {
    return "Запрошенные данные не найдены.";
  }
  if (status === 409) {
    return "Такие данные уже существуют. Проверьте введенные значения.";
  }
  if (status === 503) {
    return "Сервис геокодирования временно недоступен. Попробуйте позже.";
  }
  if (status >= 500) {
    return "Ошибка сервера. Попробуйте повторить позже.";
  }
  return fallback;
}

export function getUserErrorMessage(error: unknown, fallback: string): string {
  const source = (error ?? {}) as ErrorLike;
  const statusRaw = source.response?.status;
  const status =
    typeof statusRaw === "number" && Number.isFinite(statusRaw) ? statusRaw : null;

  const apiPayload = source.response?.data;
  let fromPayload =
    toStringValue(apiPayload?.message) ??
    toStringValue(apiPayload?.error) ??
    extractFromErrorsArray(apiPayload?.errors);
  if (!fromPayload && apiPayload && typeof apiPayload === "object") {
    fromPayload = toStringValue((apiPayload as ApiErrorPayload).code);
  }

  if (fromPayload) return localizeApiMessage(fromPayload, status);

  const fromMessage = toStringValue(source.message);
  if (fromMessage) return fromMessage;

  return mapByStatus(status, fallback);
}
