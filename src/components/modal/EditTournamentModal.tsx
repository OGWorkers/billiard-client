import { useState, useEffect } from "react";
import Input from "@/components/InputComponent";
import SelectDropdown, { type SelectOption } from "@/components/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import Modal from "@/components/modal/Modal";
import type { Club } from "@/types/club";
import type { EditTournamentRequest, TournamentPlayer } from "@/types/tournament";
import { clubService } from "@/services/clubService";

type EditTournamentModalProps = {
    isOpen: boolean;
    onClose: () => void;
    onEdit: (payload: EditTournamentRequest) => Promise<void> | void;
    initialData: {
        title: string;
        description: string;

        club: Club;

        startDate: string;
    };
};

export default function EditTournamentModal({ isOpen, onClose, onEdit, initialData }: EditTournamentModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [venueClubId, setVenueClubId] = useState("");
    const [startDate, setStartDate] = useState("");
    const [clubs, setClubs] = useState<Club[]>([]);

    useEffect(() => {
        if (!isOpen) return;

        const load = async () => {
            const clubsData = await clubService.getAll();
            setClubs(clubsData);
        };

        void load();
    }, [isOpen]);

    useEffect(() => {
        if (!isOpen || !initialData) return;

        setTitle(initialData.title ?? "");
        setDescription(initialData.description ?? "");
        setVenueClubId(String(initialData.club?.id ?? ""));
        setStartDate(initialData.startDate ?? "");
    }, [isOpen, initialData]);

    const venueOptions: SelectOption[] = [
        { value: "", label: "Выберите клуб" },
        ...clubs.map((club) => ({
            value: String(club.id),
            label: `${club.name} (${club.city})`,
        })),
    ];

    function handleClose() {
        onClose();
    }

    function handleVenueClubChange(value: string) {
        setVenueClubId(value);
    }

    async function handleSubmit() {
        await onEdit({
            title: title.trim(),
            description: description.trim(),
            clubId: Number(venueClubId),
            startDate: startDate,
        });

        handleClose();
    }

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Редактировать турнир">
            <div className="tournament-create-form">
                <div className="tournament-create-form__grid">

                    {clubs.length === 0 ? (
                        <p className="tournament-details__muted">
                            Сначала создайте хотя бы один клуб, после этого он появится в списке.
                        </p>
                    ) : null}

                    <div className="tournament-create-form__field tournament-create-form__field--full">
                        <Input
                            label="Название турнира"
                            placeholder="Например: Night Cup"
                            value={title}
                            onChange={setTitle}
                        />
                    </div>

                    <div className="tournament-create-form__field tournament-create-form__field--full">
                        <label className="app-input">
                            <span className="app-input__label">Описание турнира</span>
                            <textarea
                                className="app-input__field tournament-create-form__textarea"
                                value={description}
                                placeholder="Краткое описание турнира"
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </label>
                    </div>

                    <div className="tournament-create-form__field tournament-create-form__field--full">
                        <Input
                            label="Дата начала"
                            type="datetime-local"
                            value={startDate}
                            onChange={setStartDate}
                        />
                    </div>

                    <div className="tournament-create-form__field tournament-create-form__field--full">
                        <SelectDropdown
                            label="Клуб"
                            value={venueClubId}
                            options={venueOptions}
                            onChange={handleVenueClubChange}
                            ariaLabel="Клуб места проведения"
                        />
                    </div>
                </div>

                <div className="tournament-create-form__actions">
                    <PrimaryButton text="Отмена" onClick={handleClose} />
                    <PrimaryButton text="Сохранить изменения" onClick={handleSubmit} />
                </div>
            </div>
        </Modal>
    );
}