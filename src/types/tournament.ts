import type { Club, ClubBranch } from "@/types/club";
import { Match } from "./match";
//import type { Bracket } from "@/types/bracket";

/** Площадка турнира (филиал); старые записи могли прийти без branch */
export type TournamentBranch = Pick<
  ClubBranch,
  "id" | "clubId" | "city" | "address" | "contactPhone"
>;

export type Tournament = {
  id: number;
  slug: string;

  clubId: number;
  /** После миграции обычно заполнен */
  branchId?: number | null;
  branch?: TournamentBranch | null;
  club: Club;
  bracket: Bracket;

  title: string;
  description: string;
  billiardType: BilliardType;
  scale: TournamentScale;
  /** URL обложки после загрузки файла на сервер */
  coverUrl?: string | null;
  status: string;
  //bracketType: string;
  startDate: string;
  endDate: string;

  participantsCount: number;
  players: TournamentPlayer[]
};

export type Bracket = {
  type: BracketType;
  matchesRule: MatchRule;
  targetValue: number;
  hasThirdPlace?: boolean;

  rounds?: Round[]
  thirdPlace?: Round | null

  // double elimination
  winnersRounds?: Round[]
  losersRounds?: Round[]
  grandFinal?: Match | null
  grandFinalReset?: Match | null
  final?: Match | null
}

export type BracketType = "single_elimination" | "double_elimination";
export type MatchRule = "race_to" | "best_of";

export type Round = {
  round: number;
  matches: Match[];
}

export type TournamentPlayer = {
  id: number;
  userId: number;
  firstName: string;
  lastName: string;
  photoUrl: string;
  seed: number;
}

export type TournamentListItem = {
  id: number;
  slug: string;

  clubId?: number;
  branchId?: number | null;
  branch?: TournamentBranch | null;
  club: Club;

  title: string;
  description: string;
  billiardType: BilliardType;
  scale: TournamentScale;
  coverUrl?: string | null;

  startDate: string;
  endDate: string;

  participantsCount: number;
  status: string;
};

export type GetTournamentsParams = {
  page: number;
  limit: number;
  status?: string;
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  clubId?: number;
  participantId?: number;
  managerId?: number;
  sort?: "createdAt" | "startDate";
  order?: "asc" | "desc";
};

export type PaginatedTournamentResponse<T> = {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
};

/** Статусы заявки на турнир (согласовано с API). */
export type TournamentApplicationStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "cancelled";

export type TournamentApplication = {
  id: number;
  tournamentId: number;
  tournamentTitle?: string;
  tournamentSlug?: string;
  userId: number;
  firstName: string;
  lastName: string;
  middleName?: string;
  birthDate: string | null;
  email?: string;
  phone: string;
  gender: string;
  countryCode: string;
  city: string;
  bio: string;
  status: TournamentApplicationStatus;
  createdAt: string;
  /** Время последнего изменения записи; для даты решения при approved/rejected. */
  updatedAt?: string;
};

export type CreateTournamentApplicationRequest = {
  tournamentId: number;
  firstName: string;
  lastName: string;
  middleName?: string;
  birthDate: string;
  email?: string;
  phone: string;
  gender: string;
  countryCode: string;
  city: string;
  bio: string;
};

export type CreateTournamentRequest = {
  title: string;
  description?: string;
  billiardType: BilliardType;
  scale: TournamentScale;
  coverUrl?: string;

  managerId?: number;

  clubId: number;
  branchId: number;

  startDate?: string;

  bracket: UpdateBracketRequest;
};

export type UpdateTournamentRequest = {
  title: string;
  description?: string;
  billiardType?: BilliardType;
  scale?: TournamentScale;
  coverUrl?: string;

  clubId: number;
  /** При смене клуба бэк может подставить основной филиал, если не передать */
  branchId?: number;

  startDate?: string;

  bracket?: UpdateBracketRequest;
}

export type UpdateBracketRequest = {
  type: BracketType;
  matchesRule: MatchRule;
  targetValue: number;
  hasThirdPlace: boolean;
}

export type BilliardType =
  | "russian_pyramid"
  | "heyball"
  // | "american_pool"
  // | "snooker"
  // | "carom"
  ;

export type TournamentScale =
  | "open"
  | "city"
  | "regional"
  | "national";

export type TournamentRegisterRequest = {
  tournamentId: number;
};

export type TournamentPlaceUser = {
  userId: number;
  firstName?: string;
  lastName?: string;
};

export type FinishTournamentResponse = {
  tournamentId: number;
  /** omitempty / null, если место не определено (нет финала, нет матча за 3-е и т.д.) */
  top1?: TournamentPlaceUser | null;
  top2?: TournamentPlaceUser | null;
  top3?: TournamentPlaceUser | null;
};