"use client";

import { useToast } from "@/components/toast/ToastProvider";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { clubService } from "@/services/clubService";
import { tournamentService } from "@/services/tournamentsService";
import type { ClubBranch, ClubListItem } from "@/types/club";
import { getUserErrorMessage } from "@/utils/userError";
import type {
  BilliardType,
  BracketType,
  MatchRule,
  Tournament,
  TournamentScale,
  UpdateBracketRequest,
} from "@/types/tournament";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { formatBranchSelectLabel } from "@/utils/branchLabel";
import {
  BILLIARD_TYPE_OPTIONS,
  TOURNAMENT_SCALE_OPTIONS,
} from "@/utils/tournamentMeta";

export type TournamentForm = {
  title: string;
  description: string;
  billiardType: BilliardType | "";
  scale: TournamentScale | "";
  clubId: string;
  branchId: string;
  startDate: string;
  startTime: string;
  coverUrl: string;
  matchesRule: MatchRule | "";
  targetValue: string;
  hasThirdPlace: boolean;
  bracketType: BracketType | "";
};

export const DEFAULT_TOURNAMENT_START_TIME = "05:00";

type BracketApiResponse = {
  matchesRule?: MatchRule;
  type?: BracketType;
  targetValue?: number;
  targetScore?: number;
  hasThirdPlace?: boolean;
  thirdPlace?: unknown;
} | null;

const EMPTY_FORM: TournamentForm = {
  title: "",
  description: "",
  billiardType: "",
  scale: "",
  clubId: "",
  branchId: "",
  startDate: "",
  startTime: DEFAULT_TOURNAMENT_START_TIME,
  coverUrl: "",
  matchesRule: "",
  targetValue: "",
  hasThirdPlace: false,
  bracketType: "",
};

export const MATCH_RULE_OPTIONS = [
  { value: "", label: "Формат матча" },
  { value: "race_to", label: "До побед (Race to)" },
  { value: "best_of", label: "Серия (Best of)" },
];

export const TARGET_VALUE_BEST_OF_OPTIONS = [
  { value: "", label: "Размер серии (Best of)" },
  { value: "3", label: "BO3 — до 3 партий, победа при 2 победах" },
  { value: "5", label: "BO5 — до 5 партий, победа при 3 победах" },
  { value: "7", label: "BO7 — до 7 партий, победа при 4 победах" },
];

export const BRACKET_TYPE_OPTIONS = [
  { value: "", label: "Тип сетки" },
  { value: "single_elimination", label: "Одиночная (Single Elimination)" },
  { value: "double_elimination", label: "Двойная (Double Elimination) — в разработке", disabled: true },
];

function clampRaceToValue(value: string): string {
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 1) return "1";
  return String(Math.min(10, Math.trunc(parsed)));
}

function normalizeTargetValueForRule(matchesRule: string, targetValue: string): string {
  if (matchesRule === "best_of") {
    return targetValue === "3" || targetValue === "5" || targetValue === "7" ? targetValue : "3";
  }

  if (matchesRule === "race_to") {
    return clampRaceToValue(targetValue);
  }

  return "";
}

export function getBracketTargetValue(matchesRule: MatchRule, targetValue: string): number {
  return matchesRule === "best_of"
    ? Number(normalizeTargetValueForRule(matchesRule, targetValue))
    : Number(clampRaceToValue(targetValue || "1"));
}

function padTimePart(value: number): string {
  return String(value).padStart(2, "0");
}

function parseTournamentStartDateTime(value?: string | null): { date: string; time: string } {
  const trimmed = value?.trim() ?? "";
  if (!trimmed) {
    return {
      date: "",
      time: DEFAULT_TOURNAMENT_START_TIME,
    };
  }

  const parsed = new Date(trimmed);
  if (!Number.isNaN(parsed.getTime())) {
    const date = `${parsed.getFullYear()}-${padTimePart(parsed.getMonth() + 1)}-${padTimePart(parsed.getDate())}`;
    const time = `${padTimePart(parsed.getHours())}:${padTimePart(parsed.getMinutes())}`;
    return { date, time };
  }

  const dateMatch = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  const timeMatch = trimmed.match(/T(\d{2}:\d{2})/);
  return {
    date: dateMatch?.[1] ?? "",
    time: timeMatch?.[1] ?? DEFAULT_TOURNAMENT_START_TIME,
  };
}

export function combineStartDateTimeToIso(startDate: string, startTime: string): string | undefined {
  const date = startDate.trim();
  if (!date) return undefined;

  const normalizedTime = startTime.trim() || DEFAULT_TOURNAMENT_START_TIME;
  const parsed = new Date(`${date}T${normalizedTime}:00`);
  if (Number.isNaN(parsed.getTime())) {
    return undefined;
  }

  return parsed.toISOString();
}

function buildFormState(tournamentData: Tournament, bracketData: BracketApiResponse): TournamentForm {
  const loadedTargetValue = bracketData?.targetValue ?? bracketData?.targetScore;
  const loadedHasThirdPlace =
    typeof bracketData?.hasThirdPlace === "boolean"
      ? bracketData.hasThirdPlace
      : Boolean(bracketData?.thirdPlace);
  const { date: loadedStartDate, time: loadedStartTime } = parseTournamentStartDateTime(
    tournamentData.startDate,
  );

  const resolvedBranchId =
    tournamentData.branchId ?? tournamentData.branch?.id ?? null;

  return {
    title: tournamentData.title ?? "",
    description: tournamentData.description ?? "",
    billiardType: tournamentData.billiardType ?? "",
    scale: tournamentData.scale ?? "",
    clubId: String(tournamentData.clubId ?? ""),
    branchId: resolvedBranchId != null ? String(resolvedBranchId) : "",
    startDate: loadedStartDate,
    startTime: loadedStartTime,
    coverUrl: typeof tournamentData.coverUrl === "string" ? tournamentData.coverUrl : "",
    matchesRule: bracketData?.matchesRule ?? "",
    targetValue: loadedTargetValue ? String(loadedTargetValue) : "",
    hasThirdPlace: loadedHasThirdPlace,
    bracketType: bracketData?.type ?? "",
  };
}

function isFormChanged(form: TournamentForm, initialForm: TournamentForm | null): boolean {
  if (!initialForm) return false;

  return (
    form.title !== initialForm.title ||
    form.description !== initialForm.description ||
    form.billiardType !== initialForm.billiardType ||
    form.scale !== initialForm.scale ||
    form.clubId !== initialForm.clubId ||
    form.branchId !== initialForm.branchId ||
    form.startDate !== initialForm.startDate ||
    form.startTime !== initialForm.startTime ||
    form.coverUrl !== initialForm.coverUrl ||
    form.matchesRule !== initialForm.matchesRule ||
    form.targetValue !== initialForm.targetValue ||
    form.hasThirdPlace !== initialForm.hasThirdPlace ||
    form.bracketType !== initialForm.bracketType
  );
}

export function sanitizeRaceToInput(value: string): string {
  const digitsOnly = value.replace(/\D/g, "");
  if (!digitsOnly) return "";
  return String(Math.min(10, Number(digitsOnly)));
}

export function useUpdateTournamentForm() {
  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [branches, setBranches] = useState<ClubBranch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [form, setForm] = useState<TournamentForm>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<TournamentForm | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const paramsId = useParams<{ id: string }>();
  const router = useRouter();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const { showToast } = useToast();

  const parsedId = useMemo(() => {
    const n = Number(paramsId?.id);
    return Number.isInteger(n) && n > 0 ? n : null;
  }, [paramsId?.id]);

  const clubOptions = useMemo(
    () => [
      { value: "", label: "Выберите клуб" },
      ...clubs.map((club) => ({
        value: String(club.id),
        label: `${club.name} (${club.displayCity})`,
      })),
    ],
    [clubs],
  );

  const billiardTypeOptions = useMemo(
    () => [{ value: "", label: "Вид бильярда" }, ...BILLIARD_TYPE_OPTIONS],
    [],
  );

  const scaleOptions = useMemo(
    () => [{ value: "", label: "Масштаб турнира" }, ...TOURNAMENT_SCALE_OPTIONS],
    [],
  );

  const branchOptions = useMemo(
    () => [
      {
        value: "",
        label: branchesLoading ? "Загрузка филиалов…" : "Филиал (без смены)",
      },
      ...branches.map((b) => ({
        value: String(b.id),
        label: formatBranchSelectLabel(b),
      })),
    ],
    [branches, branchesLoading],
  );

  const isChanged = useMemo(() => isFormChanged(form, initialForm), [form, initialForm]);

  useEffect(() => {
    if (!user || !parsedId) return;
    const managerId = user.id;
    const tournamentId = parsedId;

    async function loadData() {
      setIsLoading(true);
      setLoadingError(null);

      try {
        const [clubsData, tournamentData, bracket] = await Promise.all([
          clubService.getAll(managerId),
          tournamentService.getById(tournamentId),
          tournamentService.getBracket(tournamentId),
        ]);

        if (!tournamentData) {
          setLoadingError("Турнир не найден");
          return;
        }

        const nextForm = buildFormState(tournamentData, bracket as BracketApiResponse);
        setClubs(clubsData);
        setInitialForm(nextForm);
        setForm(nextForm);
      } catch (error) {
        setLoadingError(getUserErrorMessage(error, "Не удалось загрузить данные турнира."));
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, [parsedId, user]);

  useEffect(() => {
    const cid = Number(form.clubId);
    if (!Number.isFinite(cid) || cid <= 0) {
      setBranches([]);
      return;
    }
    let cancelled = false;
    setBranchesLoading(true);
    void clubService
      .getBranches(cid)
      .then((list) => {
        if (!cancelled) setBranches(list);
      })
      .catch(() => {
        if (!cancelled) setBranches([]);
      })
      .finally(() => {
        if (!cancelled) setBranchesLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [form.clubId]);

  const updateField = <K extends keyof TournamentForm>(key: K, value: TournamentForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleClubIdChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      clubId: value,
      branchId: "",
    }));
  };

  const handleMatchesRuleChange = (value: string) => {
    const normalizedRule = (value === "race_to" || value === "best_of")
      ? value
      : "";
    setForm((prev) => ({
      ...prev,
      matchesRule: normalizedRule,
      targetValue: normalizeTargetValueForRule(normalizedRule, prev.targetValue),
    }));
  };

  const handleBracketTypeChange = (value: string) => {
    if (value === "single_elimination" || value === "double_elimination") {
      updateField("bracketType", value);
      return;
    }
    updateField("bracketType", "");
  };

  const handleBilliardTypeChange = (value: string) => {
    const allowed = BILLIARD_TYPE_OPTIONS.some((option) => option.value === value);
    updateField("billiardType", allowed ? (value as BilliardType) : "");
  };

  const handleScaleChange = (value: string) => {
    const allowed = TOURNAMENT_SCALE_OPTIONS.some((option) => option.value === value);
    updateField("scale", allowed ? (value as TournamentScale) : "");
  };

  const handleCancel = () => {
    if (!parsedId) {
      router.push("/tournaments");
      return;
    }

    router.push(`/tournaments/${parsedId}`);
  };

  const handleUpdateTournament = async () => {
    if (!parsedId || !isChanged) return;

    setAttemptedSubmit(true);
    setSaveError(null);
    setValidationError(null);
    const isStartDateValid = form.startDate.trim().length > 0;
    const isStartTimeValid = form.startTime.trim().length > 0;
    const isBilliardTypeValid = form.billiardType.length > 0;
    const isScaleValid = form.scale.length > 0;
    const isBracketTypeValid = form.bracketType.length > 0;
    const isMatchesRuleValid = form.matchesRule.length > 0;
    const isTargetValid =
      form.matchesRule === "race_to"
        ? Number(form.targetValue) >= 1 && Number(form.targetValue) <= 10
        : form.matchesRule === "best_of"
          ? ["3", "5", "7"].includes(form.targetValue)
          : false;

    const nextValidationError: string | null = !isStartDateValid
      ? "Укажите дату начала турнира."
      : !isStartTimeValid
        ? "Укажите время начала турнира."
        : !isBilliardTypeValid
          ? "Выберите вид бильярда."
          : !isScaleValid
            ? "Выберите масштаб турнира."
        : !isBracketTypeValid
          ? "Выберите тип сетки."
          : !isMatchesRuleValid
            ? "Выберите формат матча."
            : !isTargetValid
              ? "Укажите корректный target value для выбранного формата."
              : null;

    if (nextValidationError) {
      setValidationError(nextValidationError);
      showToast({
        variant: "error",
        title: "Проверьте форму турнира",
        message: nextValidationError,
      });
      return;
    }

    setIsSaving(true);
    try {
      const normalizedMatchesRule = form.matchesRule as MatchRule;
      const normalizedBracketType = form.bracketType as BracketType;
      const branchPayload =
        form.branchId.trim() !== "" && Number.isFinite(Number(form.branchId))
          ? { branchId: Number(form.branchId) }
          : {};

      await tournamentService.update(parsedId, {
        title: form.title,
        description: form.description,
        billiardType: form.billiardType as BilliardType,
        scale: form.scale as TournamentScale,
        coverUrl: form.coverUrl.trim(),
        clubId: Number(form.clubId),
        ...branchPayload,
        startDate: combineStartDateTimeToIso(form.startDate, form.startTime),
        bracket: {
          type: normalizedBracketType,
          matchesRule: normalizedMatchesRule,
          targetValue: getBracketTargetValue(normalizedMatchesRule, form.targetValue),
          hasThirdPlace: form.hasThirdPlace,
        } as UpdateBracketRequest,
      });

      showToast({
        variant: "success",
        title: "Турнир обновлен",
        message: "Изменения успешно сохранены.",
      });
      router.push(`/tournaments/${parsedId}`);
    } catch (error) {
      const message = getUserErrorMessage(
        error,
        "Не удалось обновить турнир. Проверьте данные формы.",
      );
      setSaveError(message);
      showToast({
        variant: "error",
        title: "Ошибка сохранения",
        message,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    user,
    initialized,
    isAuthorized,
    parsedId,
    form,
    clubOptions,
    branchOptions,
    billiardTypeOptions,
    scaleOptions,
    branchesLoading,
    saveError,
    loadingError,
    isLoading,
    isSaving,
    attemptedSubmit,
    validationError,
    isChanged,
    updateField,
    handleCancel,
    handleUpdateTournament,
    handleMatchesRuleChange,
    handleBracketTypeChange,
    handleBilliardTypeChange,
    handleScaleChange,
    handleClubIdChange,
  };
}
