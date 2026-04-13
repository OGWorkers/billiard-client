"use client";

import "../tournaments.css";

import { useEffect, useState } from "react";

import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";

import { useRouter } from "next/navigation";
import type { Club } from "@/types/club";
import { useAuth } from "@/store/authStore";

import Input from "@/components/InputComponent";
import SelectDropdown from "@/components/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import BackLink from "@/components/BackLink";

export type SelectOption = {
    value: string;
    label: string;
};

export default function CreateTournamentPage() {
    const [clubs, setClubs] = useState<Club[]>([]);
    const [saveError, setSaveError] = useState<string | null>(null);
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [clubId, setClubId] = useState("");

    const user = useAuth((s) => s.user);
    const router = useRouter();
    const clubOptions: SelectOption[] = [
        { value: "", label: "Выберите клуб" },
        ...clubs.map((club) => ({
            value: String(club.id),
            label: `${club.name} (${club.city})`,
        })),
    ];

    useEffect(() => {
        if (!user) {
            router.replace("/login");
        }
    }, [user, router]);

    if (!user) {
        return (
            <main className="page-shell">
                <div className="page-shell__wrap max-w w-full">
                    <p className="status-text">Перенаправление…</p>
                </div>
            </main>
        );
    }

    async function loadData() {
        const clubsData = await clubService.getAll(user?.id);
        setClubs(clubsData);
    }

    useEffect(() => {
        void loadData();
    }, []);

    async function handleCreateTournament() {
        try {
            await tournamentService.create({
                title,
                description,
                clubId: Number(clubId),
            });
            router.push("/tournaments");
        } catch (error) {
            setSaveError(error instanceof Error ? error.message : "Не удалось создать турнир");
        }
    }

    async function handleCancel() {
        setTitle("");
        router.push("/tournaments");
    }

    return (
        <main className="page-shell">
            <div className="page-shell__wrap max-w w-full">
                <BackLink href="/tournaments">← К списку турниров</BackLink>
                <section className="tournaments">
                    <h1 className="tournaments-title">Создать турнир</h1>

                    <div className="card tournament-create-form" style={{ width: "100%", maxWidth: "700px", margin: "0 auto" }}>
                        {saveError ? (
                            <div className="tournament-create-form__alerts">
                                <p className="status-text status-text--error">{saveError}</p>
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
                        </div>

                        <div className="tournament-create-form__actions">
                            <PrimaryButton text="Отмена" onClick={handleCancel} />
                            <PrimaryButton text="Создать турнир" onClick={handleCreateTournament} />
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}