import { NextResponse } from "next/server";

import { readMyClubs } from "@/lib/tournaments/clubs";

export async function GET() {
  const clubs = await readMyClubs();
  return NextResponse.json({ clubs });
}
