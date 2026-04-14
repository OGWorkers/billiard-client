"use client";

import "../tournaments.css";

import { useState } from "react";

import { useCreateTournament } from "@/hooks/useCreateTournament";
import { useRequireAuth } from "@/hooks/useRequireAuth";

import { useRouter } from "next/navigation";

import Input from "@/components/InputComponent";
import SelectDropdown from "@/components/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import BackLink from "@/components/BackLink";
import { SelectOption } from "@/components/SelectDropdown"

export default function CreateTournamentPage() {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [clubId, setClubId] = useState("");
    const router = useRouter();

    const { user, initialized, isAuthorized } = useRequireAuth();
    const { clubs, error, createTournament } = useCreateTournament(user?.id);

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
        setClubId("")
    }

    if (!isAuthorized) {
        return (
            <main className="page-shell">
                <div className="page-shell__wrap max-w w-full">
                    <p className="status-text">{initialized ? "Перенаправление…" : "Проверка авторизации…"}</p>
                </div>
            </main>
        );
    }

    return (
        <main className="page-shell">
            <div className="page-shell__wrap max-w w-full">
                <BackLink href="/tournaments">← К списку турниров</BackLink>
                <section className="tournaments">
                    <h1 className="tournaments-title">Создать турнир</h1>

                    <div className="card tournament-create-form" style={{ width: "100%", maxWidth: "700px", margin: "0 auto" }}>
                        {error ? (
                            <div className="tournament-create-form__alerts">
                                <p className="status-text status-text--error">{error}</p>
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
                            <PrimaryButton
                                text="Создать турнир"
                                onClick={() =>
                                    createTournament({
                                        title,
                                        description,
                                        clubId: Number(clubId),
                                    })
                                }
                            />
                        </div>
                    </div>
                </section>
            </div>
        </main>
    );
}