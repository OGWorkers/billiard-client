"use client";

import BackLink from "@/components/BackLink";
import "@/app/tournaments/tournaments.css";
import Input from "@/components/InputComponent";
import SelectDropdown from "@/components/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";
import type { Club } from "@/types/club";
import { useAuth } from "@/store/authStore";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

const STATUS_OPTIONS = [
    { value: "upcoming", label: "Предстоит" },
    { value: "ongoing", label: "В процессе" },
    { value: "finished", label: "Завершен" },
];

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
    const [status, setStatus] = useState("upcoming");
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

    const paramsId = useParams<{ id: string }>();
    const router = useRouter();
    const user = useAuth((s) => s.user);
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
        if (!user) {
            router.replace("/login");
        }
    }, [user, router]);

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
                setStatus(tournamentData.status ?? "upcoming");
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

    if (!user) {
        return (
            <main className="page-shell">
                <div className="page-shell__wrap max-w w-full">
                    <p className="status-text">Перенаправление…</p>
                </div>
            </main>
        );
    }

    return (
        <main className="page-shell">
            <div className="page-shell__wrap max-w w-full">
                <BackLink href={`/tournaments/${parsedId}`}>← К турниру</BackLink>
                <section className="tournaments">
                    <h1 className="tournaments-title">Редактировать турнир</h1>

                    {!parsedId ? (
                        <p className="status-text status-text--error">Некорректный id турнира</p>
                    ) : isLoading ? (
                        <p className="status-text">Загрузка данных турнира…</p>
                    ) : loadingError ? (
                        <p className="status-text status-text--error">{loadingError}</p>
                    ) : (
                        <div className="card tournament-create-form" style={{ width: "100%", maxWidth: "700px", margin: "0 auto" }}>
                            {saveError || deleteError ? (
                                <div className="tournament-create-form__alerts">
                                    {saveError ? <p className="status-text status-text--error">{saveError}</p> : null}
                                    {deleteError ? <p className="status-text status-text--error">{deleteError}</p> : null}
                                </div>
                            ) : null}

                            <div className="tournament-create-form__grid">
                                <div className="tournament-create-form__field tournament-create-form__field--full">
                                    <Input label="Название турнира" value={title} onChange={setTitle} />
                                </div>

                                <div className="tournament-create-form__field tournament-create-form__field--full">
                                    <label className="app-input">
                                        <span className="app-input__label">Описание турнира</span>
                                        <textarea
                                            className="app-input__field tournament-create-form__textarea"
                                            value={description}
                                            onChange={(event) => setDescription(event.target.value)}
                                        />
                                    </label>
                                </div>

                                <div className="tournament-create-form__field tournament-create-form__field--full">
                                    <SelectDropdown
                                        label="Клуб"
                                        value={clubId}
                                        options={clubOptions}
                                        onChange={setClubId}
                                        ariaLabel="Клуб"
                                    />
                                </div>
                                <div className="tournament-create-form__field tournament-create-form__field--full">
                                    <Input type="date" label="Дата начала турнира" value={startDate} onChange={setStartDate} />
                                </div>
                                <div className="tournament-create-form__field tournament-create-form__field--full">
                                    <SelectDropdown
                                        label="Статус турнира"
                                        value={status}
                                        options={STATUS_OPTIONS}
                                        onChange={setStatus}
                                        ariaLabel="Статус турнира"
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
        </main>
    );
}