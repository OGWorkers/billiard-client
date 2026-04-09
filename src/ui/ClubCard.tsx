import Image from "next/image";
import Link from "next/link";

type Club = {
  id: number;
  name: string;
  city: string;
  address: string;
  tables: number;
  phone: string;
  img: string;
};

type ClubCardProps = {
  club: Club;
};

export default function ClubCard({ club }: ClubCardProps) {
  return (
    <article className="club-card">
      <Link href={`/clubs/${club.id}`} className="club-card__link">
        <Image className="club-card__image" src={club.img} alt={club.name} width={640} height={420} />
        <div className="club-card__content">
          <h3 className="club-card__title">{club.name}</h3>
          <p className="club-card__text">{club.address}</p>
          <p className="club-card__text">Столов: {club.tables}</p>
        </div>
      </Link>
      <div className="club-card__phone-row">
        <a
          className="club-card__phone"
          href={`tel:${club.phone.replace(/\s+/g, "")}`}
          onClick={(event) => event.stopPropagation()}
        >
          {club.phone}
        </a>
      </div>
    </article>
  );
}
