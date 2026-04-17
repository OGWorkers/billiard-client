"use client";

import "@/app/tournaments/tournaments.css";
import "@/styles/AppSectionBand.css";
import Input from "@/components/InputComponent";
import SelectDropdown from "@/components/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import AuthRequiredState from "@/components/AuthRequiredState";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";
import type { Club } from "@/types/club";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Building2, Calendar, Text, Trophy } from "lucide-react";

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

    const paramsId = useParams<{ id: string }>();
    const router = useRouter();
    const { user, initialized, isAuthorized } = useRequireAuth();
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

    useEffect(() => {
        if (!user || !parsedId) return;
        const managerId = user.id;
        const tournamentId = parsedId;

        async function loadData() {
            setIsLoading(true);
            setLoadingError(null);

            try {
                const [clubsData, tournamentData] = await Promise.all([
                    clubService.getAll(managerId),
                    tournamentService.getById(tournamentId),
                ]);

                if (!tournamentData) {
                    setLoadingError("Турнир не найден");
                    return;
                }

                setClubs(clubsData);
                setTitle(tournamentData.title ?? "");
                setDescription(tournamentData.description ?? "");
                setClubId(String(tournamentData.clubId ?? ""));
                setStartDate(tournamentData.startDate ?? "");
            } catch (error) {
                setLoadingError(error instanceof Error ? error.message : "Не удалось загрузить турнир");
            } finally {
                setIsLoading(false);
            }
        }

        void loadData();
    }, [parsedId, user]);

    async function handleUpdateTournament() {
        if (!parsedId) return;

        setSaveError(null);
        setDeleteError(null);
        setIsSaving(true);
        try {
            await tournamentService.update(parsedId, {
                title,
                description,
                clubId: Number(clubId),
                startDate: new Date(startDate).toISOString(),
            });
            router.push(`/tournaments/${parsedId}`);
        } catch (error) {
            setSaveError(error instanceof Error ? error.message : "Не удалось обновить турнир");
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
            router.push("/tournaments");
        } catch (error) {
            setDeleteError(error instanceof Error ? error.message : "Не удалось удалить турнир");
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

    return (
        <main className="page-shell tournament-create-page">
            <div className="page-shell__wrap max-w w-full">
                <section className="app-section-band tournament-create-page__band">
                    <div className="app-section-band__bg" />
                    <div className="app-section-band__container tournament-create-page__band-container">
                        <AppBreadcrumbs className="tournament-create-page__back-link" ariaLabel="Навигация по редактированию турнира" />
                        <div className="tournament-create-page__hero">
                            <div className="tournament-create-page__hero-copy">
                                <span className="app-section-band__subtitle">Управление турнирами</span>
                                <h1 className="tournament-create-page__title">Редактирование турнира</h1>
                                <p className="tournament-create-page__lead">
                                    Обновите данные турнира, чтобы участники видели актуальные описание, клуб и дату проведения.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="tournaments tournament-create-page__card">
                    {!parsedId ? (
                        <p className="status-text status-text--error">Некорректный id турнира</p>
                    ) : isLoading ? (
                        <p className="status-text">Загрузка данных турнира…</p>
                    ) : loadingError ? (
                        <p className="status-text status-text--error">{loadingError}</p>
                    ) : (
                        <div className="tournament-create-form">
                            {saveError || deleteError ? (
                                <div className="tournament-create-form__alerts">
                                    {saveError ? <p className="status-text status-text--error">{saveError}</p> : null}
                                    {deleteError ? <p className="status-text status-text--error">{deleteError}</p> : null}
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
                                            <span className="app-input__label-star" aria-hidden="true">
                                                {" *"}
                                            </span>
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
                                        label="Тип сетки"
                                        required
                                        value={clubId}
                                        options={clubOptions}
                                        onChange={setClubId}
                                        ariaLabel="Тип сетки"
                                        leadingIcon={<Building2 size={14} />}
                                    />
                                </div>
                            </div>

                            <div className="tournament-create-form__actions">
                                <PrimaryButton text="Отмена" onClick={handleCancel} />
                                <PrimaryButton
                                    text={isDeleting ? "Удаляем..." : "Удалить"}
                                    onClick={() => setIsDeleteDialogOpen(true)}
                                    disabled={isDeleting}
                                />
                                <PrimaryButton text={isSaving ? "Сохраняем..." : "Сохранить"} onClick={handleUpdateTournament} />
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