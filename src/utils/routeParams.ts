export function parseNumericRouteParam(
  param: string | string[] | undefined,
): number | null {
  const raw = Array.isArray(param) ? param[0] : param;
  if (raw == null || raw === "") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}
