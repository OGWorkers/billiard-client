"use client";

import "../tournaments.css";
import "@/styles/layout/AppSectionBand.css";

import { useEffect, useState } from "react";
import { Building2, Calendar, Plus, Text, Trophy, X } from "lucide-react";

import { useCreateTournament } from "@/hooks/useCreateTournament";
import { useRequireAuth } from "@/hooks/useRequireAuth";

import { useRouter } from "next/navigation";

import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import { SelectOption } from "@/components/form/SelectDropdown";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { useToast } from "@/components/toast/ToastProvider";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { getUserErrorMessage } from "@/utils/userError";
import { Checkbox } from "@/components/ui/checkbox";
import {
  BRACKET_TYPE_OPTIONS,
  MATCH_RULE_OPTIONS,
  TARGET_VALUE_BEST_OF_OPTIONS,
  sanitizeRaceToInput,
} from "@/hooks/useUpdateTournamentForm";

export default function CreateTournamentPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [clubId, setClubId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [matchesRule, setMatchesRule] = useState("");
  const [targetValue, setTargetValue] = useState("");
  const [bracketType, setBracketType] = useState("");
  const [hasThirdPlace, setHasThirdPlace] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const router = useRouter();
  const { showToast } = useToast();

  const { user, initialized, isAuthorized } = useRequireAuth();
  const { clubs, loading, error, createTournament } = useCreateTournament(
    user?.id,
  );

  useEffect(() => {
    if (!initialized) return;
    if (user?.type === "physical") {
      router.replace("/tournaments");
    }
  }, [initialized, router, user?.type]);

  const clubOptions: SelectOption[] = [
    { value: "", label: "Выберите клуб" },
    ...clubs.map((club) => ({
      value: String(club.id),
      label: `${club.name} (${club.city})`,
    })),
  ];

  function handleMatchesRuleChange(value: string) {
    setMatchesRule(value);
    if (value === "best_of") {
      setTargetValue((prev) =>
        ["3", "5", "7"].includes(prev) ? prev : "3",
      );
    } else if (value === "race_to") {
      setTargetValue((prev) => {
        const n = Number(prev);
        return Number.isFinite(n) && n >= 1 ? String(Math.min(10, Math.trunc(n))) : "1";
      });
    } else {
      setTargetValue("");
    }
  }

  function handleCancel() {
    router.push("/tournaments");
    setTitle("");
    setDescription("");
    setClubId("");
    setStartDate("");
    setMatchesRule("");
    setTargetValue("");
    setBracketType("");
    setHasThirdPlace(false);
    setValidationError(null);
    setAttemptedSubmit(false);
  }

  const isTitleValid = title.trim().length > 0;
  const isClubValid = Number.isFinite(Number(clubId)) && Number(clubId) > 0;
  const isStartDateValid = startDate.trim().length > 0;
  const isMatchesRuleValid = matchesRule === "best_of" || matchesRule === "race_to";
  const isBracketTypeValid = bracketType.trim().length > 0;
  const isTargetValid =
    matchesRule === "best_of"
      ? ["3", "5", "7"].includes(targetValue)
      : matchesRule === "race_to"
        ? Number(targetValue) >= 1 && Number(targetValue) <= 10
        : false;

  function getValidationMessage(): string {
    if (!isTitleValid) return "Укажите название турнира.";
    if (!isClubValid) return "Выберите клуб организатора.";
    if (!isStartDateValid) return "Укажите дату начала турнира.";
    if (!isMatchesRuleValid) return "Выберите формат матча.";
    if (!isTargetValid) return "Укажите корректный target value для выбранного формата.";
    if (!isBracketTypeValid) return "Выберите тип сетки.";
    return "Проверьте заполнение формы.";
  }

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  if (user?.type === "physical") {
    return null;
  }

  return (
    <main className="page-shell tournament-create-page">
      <div className="page-shell__wrap max-w w-full">
        <section className="app-section-band tournament-create-page__band">
          <div className="app-section-band__bg" />
          <div className="app-section-band__container tournament-create-page__band-container">
            <AppBreadcrumbs
              className="tournament-create-page__back-link"
              ariaLabel="Навигация по созданию турнира"
            />
            <div className="tournament-create-page__hero">
              <div className="tournament-create-page__hero-copy">
                <span className="app-section-band__subtitle">
                  Управление турнирами
                </span>
                <h1 className="tournament-create-page__title">
                  Создание турнира
                </h1>
                <p className="tournament-create-page__lead">
                  Заполните основные данные о турнире и выберите клуб, в котором
                  пройдет соревнование.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="tournaments tournament-create-page__card">
          <div className="tournament-create-form">
            <div className="tournament-create-form__grid">
              <div className="tournament-create-form__field tournament-create-form__field--full">
                <Input
                  label="Название турнира"
                  required
                  placeholder="Название турнира"
                  value={title}
                  onChange={setTitle}
                  invalid={attemptedSubmit && !isTitleValid}
                  leadingIcon={<Trophy size={14} />}
                />
              </div>

              <div className="tournament-create-form__field tournament-create-form__field--full">
                <label className="app-input app-input--with-leading">
                  <span className="app-input__label">Описание турнира</span>
                  <span className="app-input__control tournament-create-form__textarea-control">
                    <span className="app-input__leading-icon">
                      <Text size={14} />
                    </span>
                    <textarea
                      className={[
                        "app-input__field",
                        "tournament-create-form__textarea",
                        attemptedSubmit ? "app-input__field--invalid" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      value={description}
                      placeholder="Краткое описание турнира"
                      onChange={(event) => setDescription(event.target.value)}
                      rows={5}
                    />
                  </span>
                </label>
              </div>

              <div className="tournament-create-form__field tournament-create-form__field--full">
                <SelectDropdown
                  label="Клуб"
                  required
                  value={clubId}
                  options={clubOptions}
                  onChange={setClubId}
                  ariaLabel="Клуб"
                  invalid={attemptedSubmit && !isClubValid}
                  leadingIcon={<Building2 size={14} />}
                />
              </div>

              <div className="tournament-create-form__field tournament-create-form__field--full">
                <Input
                  type="date"
                  label="Дата начала турнира"
                  required
                  value={startDate}
                  onChange={setStartDate}
                  invalid={attemptedSubmit && !isStartDateValid}
                  leadingIcon={<Calendar size={14} />}
                />
              </div>

              <div className="tournament-create-form__field tournament-create-form__field--full">
                <SelectDropdown
                  label="Формат матча"
                  value={matchesRule}
                  options={MATCH_RULE_OPTIONS}
                  onChange={handleMatchesRuleChange}
                  ariaLabel="Формат матча"
                  invalid={attemptedSubmit && !isMatchesRuleValid}
                />
              </div>

              {matchesRule === "best_of" ? (
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <SelectDropdown
                    label="Target value"
                    value={targetValue}
                    options={TARGET_VALUE_BEST_OF_OPTIONS}
                    onChange={setTargetValue}
                    ariaLabel="Target value"
                    invalid={attemptedSubmit && !["3", "5", "7"].includes(targetValue)}
                  />
                </div>
              ) : null}

              {matchesRule === "race_to" ? (
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <Input
                    type="number"
                    label="Target value"
                    placeholder="Введите число от 1 до 10"
                    value={targetValue}
                    onChange={(value) => setTargetValue(sanitizeRaceToInput(value))}
                    invalid={attemptedSubmit && !(Number(targetValue) >= 1 && Number(targetValue) <= 10)}
                  />
                </div>
              ) : null}

              <div className="tournament-create-form__field tournament-create-form__field--full">
                <SelectDropdown
                  label="Тип сетки"
                  value={bracketType}
                  options={BRACKET_TYPE_OPTIONS}
                  onChange={setBracketType}
                  ariaLabel="Тип сетки"
                  invalid={attemptedSubmit && !isBracketTypeValid}
                />
              </div>

              <div className="tournament-create-form__field tournament-create-form__field--full">
                <label className="flex items-center gap-3 text-sm">
                  <Checkbox
                    checked={hasThirdPlace}
                    onCheckedChange={(checked) => setHasThirdPlace(checked === true)}
                    aria-label="Матч за третье место"
                  />
                  <span>Матч за третье место</span>
                </label>
              </div>
            </div>
            {error ? (
              <div className="tournament-create-form__alerts">
                <div className="auth-alert auth-alert--error" role="alert">
                  {error}
                </div>
              </div>
            ) : null}
            {validationError ? (
              <div className="tournament-create-form__alerts">
                <div className="auth-alert auth-alert--error" role="alert">
                  {validationError}
                </div>
              </div>
            ) : null}

            <div className="tournament-create-form__actions">
              <PrimaryIconButton icon={X} text="Отмена" onClick={handleCancel} />
              <PrimaryIconButton
                icon={Plus}
                text={loading ? "Создаем..." : "Создать турнир"}
                onClick={async () => {
                  setAttemptedSubmit(true);
                  const hasInvalid =
                    !isTitleValid ||
                    !isClubValid ||
                    !isStartDateValid ||
                    !isMatchesRuleValid ||
                    !isTargetValid ||
                    !isBracketTypeValid;
                  if (hasInvalid) {
                    const message = getValidationMessage();
                    setValidationError(message);
                    showToast({
                      variant: "error",
                      title: "Проверьте форму турнира",
                      message,
                    });
                    return;
                  }
                  setValidationError(null);
                  try {
                    await createTournament({
                      title,
                      description,
                      clubId: Number(clubId),
                      startDate: startDate ? new Date(startDate).toISOString() : undefined,
                      bracket: {
                        type: bracketType,
                        matchesRule,
                        targetValue: Number(targetValue),
                        hasThirdPlace,
                      },
                    });
                    showToast({
                      variant: "success",
                      title: "Турнир создан",
                      message: "Турнир успешно добавлен.",
                    });
                  } catch (err) {
                    const message = getUserErrorMessage(
                      err,
                      "Не удалось создать турнир. Проверьте данные формы.",
                    );
                    showToast({
                      variant: "error",
                      title: "Ошибка создания",
                      message,
                    });
                  }
                }}
                disabled={loading}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
