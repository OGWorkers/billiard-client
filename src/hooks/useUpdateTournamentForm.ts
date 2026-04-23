"use client";

import { useToast } from "@/components/toast/ToastProvider";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { clubService } from "@/services/clubService";
import { tournamentService } from "@/services/tournamentsService";
import type { Club } from "@/types/club";
import { getUserErrorMessage } from "@/utils/userError";
import type { Tournament, UpdateBracketRequest } from "@/types/tournament";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

export type TournamentForm = {
  title: string;
  description: string;
  clubId: string;
  startDate: string;
  matchesRule: string;
  targetValue: string;
  hasThirdPlace: boolean;
  bracketType: string;
};

type BracketApiResponse = {
  matchesRule?: string;
  type?: string;
  targetValue?: number;
  targetScore?: number;
  hasThirdPlace?: boolean;
  thirdPlace?: unknown;
} | null;

const EMPTY_FORM: TournamentForm = {
  title: "",
  description: "",
  clubId: "",
  startDate: "",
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
  { value: "", label: "Target value" },
  { value: "3", label: "3" },
  { value: "5", label: "5" },
  { value: "7", label: "7" },
];

export const BRACKET_TYPE_OPTIONS = [
  { value: "", label: "Тип сетки" },
  { value: "single_elimination", label: "Одиночная" },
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

function getBracketTargetValue(matchesRule: string, targetValue: string): number {
  return matchesRule === "best_of"
    ? Number(normalizeTargetValueForRule(matchesRule, targetValue))
    : Number(clampRaceToValue(targetValue || "1"));
}

function buildFormState(tournamentData: Tournament, bracketData: BracketApiResponse): TournamentForm {
  const loadedTargetValue = bracketData?.targetValue ?? bracketData?.targetScore;
  const loadedHasThirdPlace =
    typeof bracketData?.hasThirdPlace === "boolean"
      ? bracketData.hasThirdPlace
      : Boolean(bracketData?.thirdPlace);

  return {
    title: tournamentData.title ?? "",
    description: tournamentData.description ?? "",
    clubId: String(tournamentData.clubId ?? ""),
    startDate: tournamentData.startDate?.slice(0, 10) ?? "",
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
    form.clubId !== initialForm.clubId ||
    form.startDate !== initialForm.startDate ||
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
  const [clubs, setClubs] = useState<Club[]>([]);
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
        label: `${club.name} (${club.city})`,
      })),
    ],
    [clubs],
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

  const updateField = <K extends keyof TournamentForm>(key: K, value: TournamentForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleMatchesRuleChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      matchesRule: value,
      targetValue: normalizeTargetValueForRule(value, prev.targetValue),
    }));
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
    const isTitleValid = form.title.trim().length > 0;
    const isDescriptionValid = form.description.trim().length > 0;
    const isClubValid = Number.isFinite(Number(form.clubId)) && Number(form.clubId) > 0;
    const isStartDateValid = form.startDate.trim().length > 0;
    const isMatchesRuleValid = form.matchesRule === "best_of" || form.matchesRule === "race_to";
    const isBracketTypeValid = form.bracketType.trim().length > 0;
    const isTargetValid =
      form.matchesRule === "best_of"
        ? ["3", "5", "7"].includes(form.targetValue)
        : form.matchesRule === "race_to"
          ? Number(form.targetValue) >= 1 && Number(form.targetValue) <= 10
          : false;

    let nextValidationError: string | null = null;
    if (!isTitleValid) nextValidationError = "Укажите название турнира.";
    else if (!isDescriptionValid) nextValidationError = "Добавьте описание турнира.";
    else if (!isClubValid) nextValidationError = "Выберите клуб.";
    else if (!isStartDateValid) nextValidationError = "Укажите дату начала турнира.";
    else if (!isMatchesRuleValid) nextValidationError = "Выберите формат матча.";
    else if (!isTargetValid) nextValidationError = "Укажите корректный target value для выбранного формата.";
    else if (!isBracketTypeValid) nextValidationError = "Выберите тип сетки.";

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
      await tournamentService.update(parsedId, {
        title: form.title,
        description: form.description,
        clubId: Number(form.clubId),
        startDate: form.startDate ? new Date(form.startDate).toISOString() : undefined,
        bracket: {
          type: form.bracketType,
          matchesRule: form.matchesRule,
          targetValue: getBracketTargetValue(form.matchesRule, form.targetValue),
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
  };
}
