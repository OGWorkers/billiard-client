"use client";

import "@/app/tournaments/tournaments.css";
import "@/styles/AppSectionBand.css";
import Input from "@/components/InputComponent";
import SelectDropdown from "@/components/SelectDropdown";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import AuthRequiredState from "@/components/AuthRequiredState";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { useToast } from "@/components/toast/ToastProvider";
import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";
import type { Club } from "@/types/club";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Building2, Calendar, Save, Split, Text, Trophy, X } from "lucide-react";
import { Bracket } from "@/types/tournament";

export default function UpdateTournamentPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [loadingError, setLoadingError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [clubId, setClubId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [matchesRule, setMatchesRule] = useState("");
  const [bracketType, setBracketType] = useState("");
  const [initialData, setInitialData] = useState<any>(null);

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
  const matchRuleOptions = [
    { value: "", label: "Формат матча" },
    { value: "race_to", label: "До побед (Race to)" },
    { value: "best_of", label: "Серия (Best of)" },
  ];
  const bracketTypeOptions = [
    { value: "", label: "Тип сетки" },
    { value: "single_elimination", label: "Одиночная" },
  ];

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

        setInitialData({
          title: tournamentData.title ?? "",
          description: tournamentData.description ?? "",
          clubId: String(tournamentData.clubId ?? ""),
          startDate: tournamentData.startDate?.slice(0, 10) ?? "",
          matchesRule: bracket?.matchesRule ?? "",
          bracketType: bracket?.type ?? "",
        });

        setClubs(clubsData);
        setTitle(tournamentData.title ?? "");
        setDescription(tournamentData.description ?? "");
        setClubId(String(tournamentData.clubId ?? ""));
        setStartDate(tournamentData.startDate ?? "");
        setMatchesRule(bracket?.matchesRule ?? "");
        setBracketType(bracket?.type ?? "");
      } catch (error) {
        setLoadingError(
          error instanceof Error
            ? error.message
            : "Не удалось загрузить турнир",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadData();
  }, [parsedId, user]);

  async function handleUpdateTournament() {
    if (!parsedId) return;
    if (!isChanged) return;

    setSaveError(null);
    setDeleteError(null);
    setIsSaving(true);
    try {
      await tournamentService.update(parsedId, {
        title,
        description,
        clubId: Number(clubId),
        startDate: startDate ? new Date(startDate).toISOString() : undefined,
        matchesRule,
        bracketType,
      });
      showToast({
        variant: "success",
        title: "Турнир обновлен",
        message: "Изменения успешно сохранены.",
      });
      router.push(`/tournaments/${parsedId}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось обновить турнир";
      setSaveError(message);
      showToast({
        variant: "error",
        title: "Ошибка сохранения",
        message,
      });
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteTournament() {
    if (!parsedId || isDeleting) return;

    setDeleteError(null);
    setIsDeleting(true);
    try {
      await tournamentService.delete(parsedId);
      setIsDeleteDialogOpen(false);
      showToast({
        variant: "success",
        title: "Турнир удален",
        message: "Турнир успешно удален.",
      });
      router.push("/tournaments");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Не удалось удалить турнир";
      setDeleteError(message);
      showToast({
        variant: "error",
        title: "Ошибка удаления",
        message,
      });
    } finally {
      setIsDeleting(false);
    }
  }

  function handleCancel() {
    if (!parsedId) {
      router.push("/tournaments");
      return;
    }
    router.push(`/tournaments/${parsedId}`);
  }

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  const isChanged =
    initialData &&
    (title !== initialData.title ||
      description !== initialData.description ||
      clubId !== initialData.clubId ||
      startDate !== initialData.startDate ||
      matchesRule !== initialData.matchesRule ||
      bracketType !== initialData.bracketType);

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
            <p className="status-text status-text--error">{loadingError}</p>
          ) : (
            <div className="tournament-create-form">
              {saveError || deleteError ? (
                <div className="tournament-create-form__alerts">
                  {saveError ? (
                    <p className="status-text status-text--error">
                      {saveError}
                    </p>
                  ) : null}
                  {deleteError ? (
                    <p className="status-text status-text--error">
                      {deleteError}
                    </p>
                  ) : null}
                </div>
              ) : null}

              <div className="tournament-create-form__grid">
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <Input
                    label="Название турнира"
                    required
                    placeholder="Название турнира"
                    value={title}
                    onChange={setTitle}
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
                        <Text size={14} />
                      </span>
                      <textarea
                        className="app-input__field tournament-create-form__textarea"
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
                    leadingIcon={<Calendar size={14} />}
                  />
                </div>
                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <SelectDropdown
                    label="Формат матча"
                    value={matchesRule}
                    options={matchRuleOptions}
                    onChange={setMatchesRule}
                    ariaLabel="Формат матча"
                  />
                </div>

                <div className="tournament-create-form__field tournament-create-form__field--full">
                  <SelectDropdown
                    label="Тип сетки"
                    value={bracketType}
                    options={bracketTypeOptions}
                    onChange={setBracketType}
                    ariaLabel="Тип сетки"
                  />
                </div>
              </div>

              <div className="tournament-create-form__actions">
                <PrimaryIconButton text="Отмена" onClick={handleCancel} icon={X} />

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
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Удалить турнир?"
        description="Турнир будет удалён без возможности восстановления."
        confirmText="Удалить"
        isConfirming={isDeleting}
        onCancel={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteTournament}
      />
    </main>
  );
}
