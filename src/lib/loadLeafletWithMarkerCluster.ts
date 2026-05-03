"use client";

/**
 * leaflet.markercluster (UMD) дописывает API в тот же объект Leaflet, что доступен как глобальный `L`.
 * Без window.L до загрузки плагина получаем «L.markerClusterGroup is not a function» в Next/Webpack.
 */
export async function loadLeafletWithMarkerCluster(): Promise<typeof import("leaflet")> {
  const leafletModule = await import("leaflet");
  type LM = typeof import("leaflet");
  const L =
    "default" in leafletModule && leafletModule.default
      ? (leafletModule.default as LM)
      : (leafletModule as unknown as LM);

  if (typeof window !== "undefined") {
    (window as unknown as { L: LM }).L = L;
  }

  await import("leaflet.markercluster");

  const Lpatched = (
    typeof window !== "undefined"
      ? (window as unknown as { L?: LM }).L
      : undefined
  ) as (LM & { markerClusterGroup?: unknown }) | undefined;

  if (Lpatched && typeof Lpatched.markerClusterGroup === "function") {
    return Lpatched as LM;
  }

  const Llocal = L as LM & { markerClusterGroup?: unknown };
  if (typeof Llocal.markerClusterGroup === "function") {
    return L;
  }

  throw new Error(
    "leaflet.markercluster не подключился: markerClusterGroup отсутствует.",
  );
}
