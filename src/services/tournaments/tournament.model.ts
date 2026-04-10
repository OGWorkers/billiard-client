export type TournamentStatus = "active" | "finished" | "upcoming";
export type OrganizerType = string;

export type TournamentCreateInput = {
  id: string;
  name: string;
  status: TournamentStatus;
  startAt: Date;
  endAt: Date;
  description: string;
  country: string;
  city: string;
  address: string;
  venueClubId: string;
  organizerType: OrganizerType;
  organizerName: string;
  format: string;
  category: string;
  billiardType: string;
  discipline: string;
  bracket: string;
  participantsCount: number;
};

export class TournamentModel {
  readonly id: string;
  readonly name: string;
  readonly status: TournamentStatus;
  readonly startAt: Date;
  readonly endAt: Date;
  readonly description: string;
  readonly country: string;
  readonly city: string;
  readonly address: string;
  readonly venueClubId: string;
  readonly organizerType: OrganizerType;
  readonly organizerName: string;
  readonly format: string;
  readonly category: string;
  readonly billiardType: string;
  readonly discipline: string;
  readonly bracket: string;
  readonly participantsCount: number;

  private constructor(data: TournamentCreateInput) {
    this.id = data.id;
    this.name = data.name;
    this.status = data.status;
    this.startAt = data.startAt;
    this.endAt = data.endAt;
    this.description = data.description;
    this.country = data.country;
    this.city = data.city;
    this.address = data.address;
    this.venueClubId = data.venueClubId;
    this.organizerType = data.organizerType;
    this.organizerName = data.organizerName;
    this.format = data.format;
    this.category = data.category;
    this.billiardType = data.billiardType;
    this.discipline = data.discipline;
    this.bracket = data.bracket;
    this.participantsCount = data.participantsCount;
  }

  static create(data: TournamentCreateInput): TournamentModel {
    return new TournamentModel(data);
  }
}
