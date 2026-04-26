"use client";

import "@/app/(public)/tournaments/tournaments.css";
import "@/styles/layout/AppSectionBand.css";
import Input from "@/components/form/InputComponent";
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
  sanitizeRaceToInput,
  useUpdateTournamentForm,
} from "@/hooks/useUpdateTournamentForm";
import { Building2, Calendar, Save, Text, Trophy, X } from "lucide-react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminUpdateTournamentPage() {
  const router = useRouter();
  const {
    user,
    initialized,
    isAuthorized,
    parsedId,
    form,
    clubOptions,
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
  } = useUpdateTournamentForm();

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
                  описание, клуб и дату проведения.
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
            <div className="auth-alert auth-alert--error" role="alert">
              {loadingError}
            </div>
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
                    invalid={attemptedSubmit && form.title.trim().length === 0}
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
                          attemptedSubmit &&
                          form.description.trim().length === 0
                            ? "app-input__field--invalid"
                            : "",
                        ]
                          .filter(Boolean)
                          .join(" ")}
                        value={form.description}
                        placeholder="Краткое описание турнира"
                        onChange={(event) =>
                          updateField("description", event.target.value)
                        }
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
                    onChange={(value) => updateField("clubId", value)}
                    ariaLabel="Клуб"
                    invalid={
                      attemptedSubmit &&
                      (!Number.isFinite(Number(form.clubId)) ||
                        Number(form.clubId) <= 0)
                    }
                    leadingIcon={<Building2 size={14} />}
                  />
                </div>
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <Input
                    type="date"
                    label="Дата начала турнира"
                    required
                    value={form.startDate}
                    onChange={(value) => updateField("startDate", value)}
                    invalid={
                      attemptedSubmit && form.startDate.trim().length === 0
                    }
                    leadingIcon={<Calendar size={14} />}
                  />
                </div>
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <SelectDropdown
                    label="Формат матча"
                    value={form.matchesRule}
                    options={MATCH_RULE_OPTIONS}
                    onChange={handleMatchesRuleChange}
                    ariaLabel="Формат матча"
                    invalid={
                      attemptedSubmit &&
                      !["best_of", "race_to"].includes(form.matchesRule)
                    }
                  />
                </div>

                {form.matchesRule === "best_of" ? (
                  <div className="tournament-create-form__field tournament-create-form__field--full">
                    <SelectDropdown
                      label="Target value"
                      value={form.targetValue}
                      options={TARGET_VALUE_BEST_OF_OPTIONS}
                      onChange={(value) => updateField("targetValue", value)}
                      ariaLabel="Target value"
                      invalid={
                        attemptedSubmit &&
                        !["3", "5", "7"].includes(form.targetValue)
                      }
                    />
                  </div>
                ) : null}

                {form.matchesRule === "race_to" ? (
                  <div className="tournament-create-form__field tournament-create-form__field--full">
                    <Input
                      type="number"
                      label="Target value"
                      placeholder="Введите число от 1 до 10"
                      value={form.targetValue}
                      onChange={(value) => {
                        updateField("targetValue", sanitizeRaceToInput(value));
                      }}
                      invalid={
                        attemptedSubmit &&
                        !(
                          Number(form.targetValue) >= 1 &&
                          Number(form.targetValue) <= 10
                        )
                      }
                    />
                  </div>
                ) : null}

                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <SelectDropdown
                    label="Тип сетки"
                    value={form.bracketType}
                    options={BRACKET_TYPE_OPTIONS}
                    onChange={(value) => updateField("bracketType", value)}
                    ariaLabel="Тип сетки"
                    invalid={
                      attemptedSubmit && form.bracketType.trim().length === 0
                    }
                  />
                </div>

                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <label className="flex items-center gap-3 text-sm">
                    <Checkbox
                      checked={form.hasThirdPlace}
                      onCheckedChange={(checked) =>
                        updateField("hasThirdPlace", checked === true)
                      }
                      aria-label="Матч за третье место"
                    />
                    <span>Матч за третье место</span>
                  </label>
                </div>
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
                <PrimaryIconButton
                  text="Отмена"
                  onClick={handleCancel}
                  icon={X}
                />

                <PrimaryIconButton
                  text={isSaving ? "Сохраняем..." : "Сохранить"}
                  onClick={handleUpdateTournament}
                  disabled={!isChanged || isSaving}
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
