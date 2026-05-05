"use client";

import "@/app/(public)/tournaments/tournaments.css";
import "@/styles/layout/AppSectionBand.css";
import Input from "@/components/form/InputComponent";
import DateFieldPicker from "@/components/form/DateFieldPicker";
import SelectDropdown from "@/components/form/SelectDropdown";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  BRACKET_TYPE_OPTIONS,
  MATCH_RULE_OPTIONS,
  TARGET_VALUE_BEST_OF_OPTIONS,
  DEFAULT_TOURNAMENT_START_TIME,
  sanitizeRaceToInput,
  useUpdateTournamentForm,
} from "@/hooks/useUpdateTournamentForm";
import { Building2, Clock4, Edit, Globe, MapPin, Network, Save, Scale, Target, Trophy, X } from "lucide-react";
import TournamentCoverFormField from "@/components/tournament/TournamentCoverFormField";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function UpdateTournamentPage() {
  const router = useRouter();
  const [isCoverUploading, setIsCoverUploading] = useState(false);
  const {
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
    validationError,
    attemptedSubmit,
    isLoading,
    isSaving,
    isChanged,
    updateField,
    handleCancel,
    handleUpdateTournament,
    handleMatchesRuleChange,
    handleBracketTypeChange,
    handleBilliardTypeChange,
    handleScaleChange,
    handleClubIdChange,
  } = useUpdateTournamentForm();
  const isFormBusy = isSaving || isCoverUploading;

  useEffect(() => {
    if (!initialized) return;
    if (user?.type === "physical") {
      router.replace("/tournaments");
    }
  }, [initialized, router, user?.type]);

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
              ariaLabel="Навигация по редактированию турнира"
            />
            <div className="tournament-create-page__hero">
              <div className="tournament-create-page__hero-copy">
                <span className="app-section-band__subtitle">
                  Управление турнирами
                </span>
                <h1 className="tournament-create-page__title">
                  Редактирование турнира
                </h1>
                <p className="tournament-create-page__lead">
                  Обновите данные турнира, чтобы участники видели актуальные
                  данные.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="tournaments tournament-create-page__card">
          {!parsedId ? (
            <p className="status-text status-text--error">
              Некорректный id турнира
            </p>
          ) : isLoading ? (
            <LoadingSkeleton lines={4} />
          ) : loadingError ? (
            <div className="auth-alert auth-alert--error" role="alert">{loadingError}</div>
          ) : (
            <div className="tournament-create-form">
              <div className="tournament-create-form__grid">
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <Input
                    label="Название турнира"
                    required
                    placeholder="Название турнира"
                    value={form.title}
                    onChange={(value) => updateField("title", value)}
                    leadingIcon={<Trophy size={14} />}
                  />
                </div>

                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <label className="app-input app-input--with-leading">
                    <span className="app-input__label">
                      Описание турнира
                    </span>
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
                        value={form.description}
                        placeholder="Краткое описание турнира"
                        onChange={(event) => updateField("description", event.target.value)}
                        rows={5}
                      />
                    </span>
                  </label>
                </div>

                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <SelectDropdown
                    label="Клуб"
                    required
                    value={form.clubId}
                    options={clubOptions}
                    onChange={handleClubIdChange}
                    ariaLabel="Клуб"
                    leadingIcon={<Building2 size={14} />}
                    className="tournament-update__adress"
                  />
                </div>
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <SelectDropdown
                    label="Филиал (площадка)"
                    value={form.branchId}
                    options={branchOptions}
                    onChange={(value) => updateField("branchId", value)}
                    ariaLabel="Филиал"
                    leadingIcon={<MapPin size={14} />}
                    className="tournament-update__adress"
                  />
                  {branchesLoading ? (
                    <p className="text-xs text-muted-foreground mt-1">Загрузка списка филиалов…</p>
                  ) : null}
                </div>
                <div className="tournament-create-form__field">
                  <div className="app-input">
                    <span className="app-input__label">
                      Дата начала турнира
                      <span className="app-input__label-star" aria-hidden="true"> *</span>
                    </span>
                    <DateFieldPicker
                      value={form.startDate}
                      onChange={(value) => updateField("startDate", value)}
                      placeholder="Дата начала турнира"
                      ariaLabel="Дата начала турнира"
                    />
                  </div>
                </div>
                <div className="tournament-create-form__field tournament-update__start-time">
                  <Input
                    type="time"
                    label="Время начала турнира"
                    required
                    value={form.startTime || DEFAULT_TOURNAMENT_START_TIME}
                    onChange={(value) => updateField("startTime", value)}
                    leadingIcon={<Clock4 size={14} />}
                  />
                </div>
                <div className="tournament-create-form__field">
                  <SelectDropdown
                    label="Вид бильярда"
                    required
                    value={form.billiardType}
                    options={billiardTypeOptions}
                    onChange={handleBilliardTypeChange}
                    ariaLabel="Вид бильярда"
                    leadingIcon={<Trophy size={14} />}
                  />
                </div>
                <div className="tournament-create-form__field">
                  <SelectDropdown
                    label="Масштаб турнира"
                    required
                    value={form.scale}
                    options={scaleOptions}
                    onChange={handleScaleChange}
                    ariaLabel="Масштаб турнира"
                    leadingIcon={<Globe size={14} />}
                  />
                </div>
                <div className="tournament-create-form__field">
                  <SelectDropdown
                    label="Тип сетки"
                    value={form.bracketType}
                    options={BRACKET_TYPE_OPTIONS}
                    onChange={handleBracketTypeChange}
                    ariaLabel="Тип сетки"
                    leadingIcon={<Network size={14}/>}
                    className="tournament-update__adress"
                  />
                </div>
                <div className="tournament-create-form__field">
                  <SelectDropdown
                    label="Формат матча"
                    value={form.matchesRule}
                    options={MATCH_RULE_OPTIONS}
                    onChange={handleMatchesRuleChange}
                    ariaLabel="Формат матча"
                    leadingIcon={<Scale size={14} />}
                  />
                </div>

                {form.matchesRule === "best_of" ? (
                  <div className="tournament-create-form__field tournament-create-form__field--full">
                    <SelectDropdown
                      label="Целевое значение для формата Best Of"
                      value={form.targetValue}
                      options={TARGET_VALUE_BEST_OF_OPTIONS}
                      onChange={(value) => updateField("targetValue", value)}
                      ariaLabel="Целевое значение для формата Best Of"
                      leadingIcon={<Target size={14} />}
                    />
                  </div>
                ) : null}

                {form.matchesRule === "race_to" ? (
                  <div className="tournament-create-form__field tournament-create-form__field--full">
                    <Input
                      type="number"
                      label="Целевое значение для формата Race To"
                      placeholder="Введите число от 1 до 10"
                      value={form.targetValue}
                      onChange={(value) => {
                        updateField("targetValue", sanitizeRaceToInput(value));
                      }}
                      invalid={attemptedSubmit && !(Number(form.targetValue) >= 1 && Number(form.targetValue) <= 10)}
                      leadingIcon={<Target size={14} />}
                    />
                  </div>
                ) : null}

                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <label className="flex flex-col gap-1 text-sm">
                    <span className="flex items-center gap-3">
                      <Checkbox
                        checked={form.hasThirdPlace}
                        onCheckedChange={(checked) => updateField("hasThirdPlace", checked === true)}
                        aria-label="Матч за третье место"
                      />
                      <span>Матч за третье место</span>
                    </span>
                    
                  </label>
                </div>

                <TournamentCoverFormField
                  coverUrl={form.coverUrl}
                  onChange={(next) => updateField("coverUrl", next)}
                  disabled={isFormBusy}
                  onUploadingChange={setIsCoverUploading}
                />
              </div>
              {validationError ? (
                <div className="tournament-create-form__alerts">
                  <div className="auth-alert auth-alert--error" role="alert">
                    {validationError}
                  </div>
                </div>
              ) : null}
              {saveError ? (
                <div className="tournament-create-form__alerts">
                  <div className="auth-alert auth-alert--error" role="alert">
                    {saveError}
                  </div>
                </div>
              ) : null}

              <div className="tournament-create-form__actions">
                <PrimaryIconButton text="Отмена" onClick={handleCancel} icon={X} disabled={isFormBusy} />

                <PrimaryIconButton
                  text={isCoverUploading ? "Загружаем обложку..." : isSaving ? "Сохраняем..." : "Сохранить"}
                  onClick={() => {
                    if (isCoverUploading) {
                      return;
                    }

                    void handleUpdateTournament();
                  }}
                  disabled={!isChanged || isFormBusy}
                  icon={Save}
                />
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
