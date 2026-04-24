import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { Check } from "lucide-react";
import "@/styles/application/cards.css";

type ClubManagerInviteCardProps = {
  managerName: string;
  clubName: string;
};

export default function ClubManagerInviteCard({
  managerName,
  clubName,
}: ClubManagerInviteCardProps) {
  return (
    <article className="application-card">
      <div className="application-card__inline-layout">
        <div className="application-card__content">
          <h3 className="application-card__title">Заявка на роль руководителя клуба</h3>
          <p className="application-card__text">
            Руководитель {managerName} из клуба {clubName} хочет добавить вас в
            руководительский состав клуба.
          </p>
          <p className="application-card__meta">Ожидает вашего решения</p>
        </div>
        <div className="application-card__actions application-card__actions--inline">
          <PrimaryButton
            text="Отказать"
            className="application-card__button application-card__button--decline"
          />
          <PrimaryIconButton
            text="Подтвердить"
            icon={Check}
            className="application-card__button application-card__button--approve"
          />
        </div>
      </div>
    </article>
  );
}
