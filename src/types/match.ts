
export type UpdateMatchScoreRequest = {
    score1: number;
    score2: number;
}

export type Match = {
    id: number;
    player1Id: number | null;
    player2Id: number | null;
    winnerId: number | null;
    score1: number;
    score2: number;
    type: string;
    nextMatchId: number | null; // куда идёт победитель
    nextLoserMatchId: number | null   // куда идёт проигравший (только для winners bracket)
    status: string;
}
