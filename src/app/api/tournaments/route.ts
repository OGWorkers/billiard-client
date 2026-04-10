import { NextResponse } from "next/server";

import { createTournament, readAllTournaments } from "@/lib/tournaments/tournaments";
import {
  isTournamentBracketType,
  type TournamentPayload,
} from "@/types/tournaments";

const validatePayload = (
  payload: Partial<TournamentPayload>,
): payload is TournamentPayload => {
  if (
    !payload.title ||
    !payload.format ||
    !payload.category ||
    !payload.billiardType ||
    !payload.discipline ||
    !isTournamentBracketType(payload.bracketType) ||
    !payload.organizer ||
    !payload.address ||
    !payload.city ||
    !payload.club ||
    !payload.startDate ||
    !payload.endDate
  ) {
    return false;
  }

  const playersCount = Number(payload.playersCount);
  const prizeKzt = Number(payload.prizeKzt);
  const startDate = new Date(payload.startDate).getTime();
  const endDate = new Date(payload.endDate).getTime();

  if (
    Number.isNaN(playersCount) ||
    Number.isNaN(prizeKzt) ||
    Number.isNaN(startDate) ||
    Number.isNaN(endDate)
  ) {
    return false;
  }

  return playersCount > 1 && prizeKzt >= 0 && startDate < endDate;
};

export async function GET() {
  const tournaments = await readAllTournaments();
  return NextResponse.json({ tournaments });
}

export async function POST(request: Request) {
  const body = (await request.json()) as Partial<TournamentPayload>;

  if (!validatePayload(body)) {
    return NextResponse.json(
      { message: "Некорректные данные турнира." },
      { status: 400 },
    );
  }

  const tournament = await createTournament({
    ...body,
    playersCount: Number(body.playersCount),
    prizeKzt: Number(body.prizeKzt),
  });

  return NextResponse.json({ tournament }, { status: 201 });
}
