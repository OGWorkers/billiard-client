"use client";

import "../tournaments.css";
import "@/styles/AppSectionBand.css";

import { useState } from "react";
import { Building2, Text, Trophy } from "lucide-react";

import { useCreateTournament } from "@/hooks/useCreateTournament";
import { useRequireAuth } from "@/hooks/useRequireAuth";

import { useRouter } from "next/navigation";

import Input from "@/components/InputComponent";
import SelectDropdown from "@/components/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
import { SelectOption } from "@/components/SelectDropdown";
import AuthRequiredState from "@/components/AuthRequiredState";
import { useToast } from "@/components/toast/ToastProvider";

export default function CreateTournamentPage() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [clubId, setClubId] = useState("");
    const router = useRouter();
    const { showToast } = useToast();

    const { user, initialized, isAuthorized } = useRequireAuth();
    const { clubs, loading, error, createTournament } = useCreateTournament(user?.id);

    const clubOptions: SelectOption[] = [
        { value: "", label: "Выберите клуб" },
        ...clubs.map((club) => ({
            value: String(club.id),
            label: `${club.name} (${club.city})`,
        })),
    ];

    function handleCancel() {
        router.push("/tournaments");
        setTitle("");
        setDescription("");
        setClubId("");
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
                        <AppBreadcrumbs className="tournament-create-page__back-link" ariaLabel="Навигация по созданию турнира" />
                        <div className="tournament-create-page__hero">
                            <div className="tournament-create-page__hero-copy">
                                <span className="app-section-band__subtitle">Управление турнирами</span>
                                <h1 className="tournament-create-page__title">Создание турнира</h1>
                                <p className="tournament-create-page__lead">
                                    Заполните основные данные о турнире и выберите клуб, в котором пройдет соревнование.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                <section className="tournaments tournament-create-page__card">
                    <div className="tournament-create-form">
                        {error ? (
                            <div className="tournament-create-form__alerts">
                                <p className="status-text status-text--error">{error}</p>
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
                        </div>

                        <div className="tournament-create-form__actions">
                            <PrimaryButton text="Отмена" onClick={handleCancel} />
                            <PrimaryButton
                                text={loading ? "Создаем..." : "Создать турнир"}
                                onClick={async () => {
                                    try {
                                        await createTournament({
                                            title,
                                            description,
                                            clubId: Number(clubId),
                                        });
                                        showToast({
                                            variant: "success",
                                            title: "Турнир создан",
                                            message: "Турнир успешно добавлен.",
                                        });
                                    } catch (err) {
                                        const message =
                                            err instanceof Error
                                                ? err.message
                                                : "Не удалось создать турнир";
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