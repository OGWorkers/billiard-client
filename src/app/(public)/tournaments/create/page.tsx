"use client";

import "../tournaments.css";
import "@/styles/layout/AppSectionBand.css";

import { useEffect, useRef, useState } from "react";
import { Building2, Clock4, Edit, Globe, MapPin, Network, Plus, Scale, Target, Trophy, X } from "lucide-react";

import { useCreateTournament } from "@/hooks/useCreateTournament";
import { useRequireAuth } from "@/hooks/useRequireAuth";

import { useRouter } from "next/navigation";

import Input from "@/components/form/InputComponent";
import DateFieldPicker from "@/components/form/DateFieldPicker";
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
  combineStartDateTimeToIso,
  DEFAULT_TOURNAMENT_START_TIME,
  MATCH_RULE_OPTIONS,
  TARGET_VALUE_BEST_OF_OPTIONS,
  sanitizeRaceToInput,
  getBracketTargetValue,
} from "@/hooks/useUpdateTournamentForm";
import type {
  BilliardType,
  BracketType,
  MatchRule,
  TournamentScale,
} from "@/types/tournament";
import TournamentCoverFormField from "@/components/tournament/TournamentCoverFormField";
import { clubService } from "@/services/clubService";
import type { ClubBranch } from "@/types/club";
import { formatBranchSelectLabel } from "@/utils/branchLabel";
import {
  BILLIARD_TYPE_OPTIONS,
  TOURNAMENT_SCALE_OPTIONS,
} from "@/utils/tournamentMeta";

export default function CreateTournamentPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  const [billiardType, setBilliardType] = useState<BilliardType | "">("");
  const [scale, setScale] = useState<TournamentScale | "">("");
  const [clubId, setClubId] = useState("");
  const [branchId, setBranchId] = useState("");
  const [branches, setBranches] = useState<ClubBranch[]>([]);
  const [branchesLoading, setBranchesLoading] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState(DEFAULT_TOURNAMENT_START_TIME);
  const [matchesRule, setMatchesRule] = useState<MatchRule | "">("");
  const [targetValue, setTargetValue] = useState("");
  const [bracketType, setBracketType] = useState<BracketType | "">("");
  const [hasThirdPlace, setHasThirdPlace] = useState(false);
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const branchRequestSeqRef = useRef(0);
  const router = useRouter();
  const { showToast } = useToast();

  const { user, initialized, isAuthorized } = useRequireAuth();
  const { clubs, loading, error, createTournament } = useCreateTournament(
    user?.id,
  );

  async function handleClubChange(nextClubId: string) {
    setClubId(nextClubId);
    setBranchId("");

    const cid = Number(nextClubId);
    if (!Number.isFinite(cid) || cid <= 0) {
      setBranches([]);
      setBranchesLoading(false);
      return;
    }

    const requestSeq = branchRequestSeqRef.current + 1;
    branchRequestSeqRef.current = requestSeq;
    setBranchesLoading(true);

    try {
      const list = await clubService.getBranches(cid);
      if (branchRequestSeqRef.current !== requestSeq) return;
      setBranches(list);
    } catch {
      if (branchRequestSeqRef.current !== requestSeq) return;
      setBranches([]);
    } finally {
      if (branchRequestSeqRef.current === requestSeq) {
        setBranchesLoading(false);
      }
    }
  }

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
      label: `${club.name} (${club.displayCity})`,
    })),
  ];

  const branchOptions: SelectOption[] = [
    {
      value: "",
      label: branchesLoading ? "Загрузка филиалов…" : "Выберите филиал",
    },
    ...branches.map((b) => ({
      value: String(b.id),
      label: formatBranchSelectLabel(b),
    })),
  ];
  const billiardTypeOptions: SelectOption[] = [
    { value: "", label: "Вид бильярда" },
    ...BILLIARD_TYPE_OPTIONS,
  ];
  const scaleOptions: SelectOption[] = [
    { value: "", label: "Масштаб турнира" },
    ...TOURNAMENT_SCALE_OPTIONS,
  ];

  function handleMatchesRuleChange(value: string) {
    const normalizedRule = value === "race_to" || value === "best_of" ? value : "";
    setMatchesRule(normalizedRule);
    if (normalizedRule === "best_of") {
      setTargetValue((prev) =>
        ["3", "5", "7"].includes(prev) ? prev : "3",
      );
    } else if (normalizedRule === "race_to") {
      setTargetValue((prev) => {
        const n = Number(prev);
        return Number.isFinite(n) && n >= 1 ? String(Math.min(10, Math.trunc(n))) : "1";
      });
    } else {
      setTargetValue("");
    }
  }

  function handleBracketTypeChange(value: string) {
    if (value === "single_elimination" || value === "double_elimination") {
      setBracketType(value);
      return;
    }
    setBracketType("");
  }

  function handleCancel() {
    router.push("/tournaments");
    setTitle("");
    setDescription("");
    setClubId("");
    setBranchId("");
    setBilliardType("");
    setScale("");
    setBranches([]);
    setStartDate("");
    setStartTime(DEFAULT_TOURNAMENT_START_TIME);
    setMatchesRule("");
    setTargetValue("");
    setBracketType("");
    setHasThirdPlace(false);
    setCoverUrl("");
    setValidationError(null);
    setAttemptedSubmit(false);
  }

  const isTitleValid = title.trim().length > 0;
  const isClubValid = Number.isFinite(Number(clubId)) && Number(clubId) > 0;
  const isBranchValid = Number.isFinite(Number(branchId)) && Number(branchId) > 0;
  const isStartDateValid = startDate.trim().length > 0;
  const isStartTimeValid = startTime.trim().length > 0;
  const isBilliardTypeValid = billiardType.length > 0;
  const isScaleValid = scale.length > 0;
  const isBracketTypeValid = bracketType.length > 0;
  const isMatchesRuleValid = matchesRule.length > 0;
  const isTargetValid =
    matchesRule === "race_to"
      ? Number(targetValue) >= 1 && Number(targetValue) <= 10
      : matchesRule === "best_of"
      ? ["3", "5", "7"].includes(targetValue)
      : true;
  const isFormBusy = loading || isCoverUploading;

  function getValidationMessage(): string {
    if (!isTitleValid) return "Укажите название турнира.";
    if (!isClubValid) return "Выберите клуб организатора.";
    if (!isBranchValid) return "Выберите филиал, где пройдёт турнир.";
    if (!isStartDateValid) return "Укажите дату начала турнира.";
    if (!isStartTimeValid) return "Укажите время начала турнира.";
    if (!isBilliardTypeValid) return "Выберите вид бильярда.";
    if (!isScaleValid) return "Выберите масштаб турнира.";
    if (!isBracketTypeValid) return "Выберите тип сетки.";
    if (!isMatchesRuleValid) return "Выберите формат матча.";
    if (!isTargetValid) return "Укажите корректный target value для выбранного формата.";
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
                  Заполните основные данные, выберите клуб и филиал — площадку
                  проведения.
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
                      <Edit size={14} />
                    </span>
                    <textarea
                      className={[
                        "app-input__field",
                        "tournament-create-form__textarea",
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
                  onChange={handleClubChange}
                  ariaLabel="Клуб"
                  invalid={attemptedSubmit && !isClubValid}
                  leadingIcon={<Building2 size={14} />}
                />
              </div>

              <div className="tournament-create-form__field tournament-create-form__field--full">
                <SelectDropdown
                  label="Филиал (площадка)"
                  required
                  value={branchId}
                  options={branchOptions}
                  onChange={setBranchId}
                  ariaLabel="Филиал"
                  invalid={attemptedSubmit && !isBranchValid}
                  leadingIcon={<MapPin size={14} />}
                />
              </div>

              <div className="tournament-create-form__field">
                <div className="app-input">
                  <span className="app-input__label">
                    Дата начала турнира
                    <span className="app-input__label-star" aria-hidden="true"> *</span>
                  </span>
                  <DateFieldPicker
                    value={startDate}
                    onChange={setStartDate}
                    placeholder="Дата начала турнира"
                    ariaLabel="Дата начала турнира"
                    className={attemptedSubmit && !isStartDateValid ? "app-date-field__trigger--invalid" : ""}
                  />
                </div>
              </div>

              <div className="tournament-create-form__field">
                <Input
                  type="time"
                  label="Время начала турнира"
                  required
                  value={startTime}
                  onChange={setStartTime}
                  invalid={attemptedSubmit && !isStartTimeValid}
                  leadingIcon={<Clock4 size={14} />}
                />
              </div>

              <div className="tournament-create-form__field">
                <SelectDropdown
                  label="Вид бильярда"
                  required
                  value={billiardType}
                  options={billiardTypeOptions}
                  onChange={(value) =>
                    setBilliardType(
                      BILLIARD_TYPE_OPTIONS.some((option) => option.value === value)
                        ? (value as BilliardType)
                        : "",
                    )
                  }
                  ariaLabel="Вид бильярда"
                  invalid={attemptedSubmit && !isBilliardTypeValid}
                  leadingIcon={<Trophy size={14} />}
                />
              </div>

              <div className="tournament-create-form__field">
                <SelectDropdown
                  label="Масштаб турнира"
                  required
                  value={scale}
                  options={scaleOptions}
                  onChange={(value) =>
                    setScale(
                      TOURNAMENT_SCALE_OPTIONS.some((option) => option.value === value)
                        ? (value as TournamentScale)
                        : "",
                    )
                  }
                  ariaLabel="Масштаб турнира"
                  invalid={attemptedSubmit && !isScaleValid}
                  leadingIcon={<Globe size={14} />}
                />
              </div>

              <div className="tournament-create-form__field">
                <SelectDropdown
                  label="Тип сетки"
                  required
                  value={bracketType}
                  options={BRACKET_TYPE_OPTIONS}
                  onChange={handleBracketTypeChange}
                  ariaLabel="Тип сетки"
                  invalid={attemptedSubmit && !isBracketTypeValid}
                  leadingIcon={<Network size={14} />}
                />
              </div>

              <div className="tournament-create-form__field">
                <SelectDropdown
                  label="Формат матча"
                  required
                  value={matchesRule}
                  options={MATCH_RULE_OPTIONS}
                  onChange={handleMatchesRuleChange}
                  ariaLabel="Формат матча"
                  invalid={attemptedSubmit && !isMatchesRuleValid}
                  leadingIcon={<Scale size={14} />}
                />
              </div>

              {matchesRule === "best_of" ? (
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <SelectDropdown
                    label="Target value"
                    required
                    value={targetValue}
                    options={TARGET_VALUE_BEST_OF_OPTIONS}
                    onChange={setTargetValue}
                    ariaLabel="Target value"
                    invalid={attemptedSubmit && !isTargetValid}
                    leadingIcon={<Target size={14} />}
                  />
                </div>
              ) : null}

              {matchesRule === "race_to" ? (
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <Input
                    type="number"
                    label="Target value"
                    required
                    placeholder="Введите число от 1 до 10"
                    value={targetValue}
                    onChange={(value) => setTargetValue(sanitizeRaceToInput(value))}
                    invalid={attemptedSubmit && !isTargetValid}
                    leadingIcon={<Target size={14} />}
                  />
                </div>
              ) : null}

              <div className="tournament-create-form__field tournament-create-form__field--full">
                <label className="flex flex-col gap-1 text-sm">
                  <span className="flex items-center gap-3">
                    <Checkbox
                      checked={hasThirdPlace}
                      onCheckedChange={(checked) => setHasThirdPlace(checked === true)}
                      aria-label="Матч за третье место"
                    />
                    <span>Матч за третье место</span>
                  </span>
                  
                </label>
              </div>

              <TournamentCoverFormField
                coverUrl={coverUrl}
                onChange={setCoverUrl}
                disabled={isFormBusy}
                onUploadingChange={setIsCoverUploading}
              />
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
              <PrimaryIconButton icon={X} text="Отмена" onClick={handleCancel} disabled={isFormBusy} />
              <PrimaryIconButton
                icon={Plus}
                text={isCoverUploading ? "Загружаем обложку..." : loading ? "Создаем..." : "Создать турнир"}
                onClick={async () => {
                  if (isCoverUploading) {
                    const message = "Дождитесь завершения загрузки обложки перед созданием турнира.";
                    setValidationError(message);
                    showToast({
                      variant: "error",
                      title: "Обложка еще загружается",
                      message,
                    });
                    return;
                  }
                  setAttemptedSubmit(true);
                  const hasInvalid =
                    !isTitleValid ||
                    !isClubValid ||
                    !isBranchValid ||
                    !isStartDateValid ||
                    !isStartTimeValid ||
                    !isBilliardTypeValid ||
                    !isScaleValid ||
                    !isBracketTypeValid ||
                    !isMatchesRuleValid ||
                    !isTargetValid;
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
                    const normalizedMatchesRule = matchesRule as MatchRule;
                    const normalizedBracketType = bracketType as BracketType;
                    await createTournament({
                      title,
                      description,
                      billiardType: billiardType as BilliardType,
                      scale: scale as TournamentScale,
                      ...(coverUrl.trim() ? { coverUrl: coverUrl.trim() } : {}),
                      clubId: Number(clubId),
                      branchId: Number(branchId),
                      startDate: combineStartDateTimeToIso(startDate, startTime),
                      bracket: {
                        type: normalizedBracketType,
                        matchesRule: normalizedMatchesRule,
                        targetValue: getBracketTargetValue(normalizedMatchesRule, targetValue),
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
                disabled={isFormBusy}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
