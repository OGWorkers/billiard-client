"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Phone, MousePointerClick } from "lucide-react";
import { renderToStaticMarkup } from "react-dom/server";
import "@/styles/map/GeocodeMap.css";
import { loadLeafletWithMarkerCluster } from "@/lib/loadLeafletWithMarkerCluster";
import { escapeHtml } from "@/utils/escapeHtml";
import type { DivIcon, LeafletEvent, Map as LeafletMap, MarkerClusterGroup } from "leaflet";

type LeafletModule = typeof import("leaflet");

/** Маркер карты: филиал; id — ID филиала, clubId — клуб для ссылки */
interface Club {
  id: string | number;
  clubId: number;
  slug?: string;
  /** Название клуба (бренд в попапе) */
  name: string;
  latitude?: number;
  longitude?: number;
  address?: string;
  city?: string;
  contactPhone?: string;
}

interface GeocodeMapProps {
  clubs: Club[];
  onClubClick?: (club: Club) => void;
}

const PinIconSvg = renderToStaticMarkup(<MapPin size={14} className="inline-block mr-1" />);
const PhoneIconSvg = renderToStaticMarkup(<Phone size={14} className="inline-block mr-1" />);
const ClickIconSvg = renderToStaticMarkup(<MousePointerClick size={12} className="inline-block mr-1" />);

export default function GeocodeMap({ clubs, onClubClick }: GeocodeMapProps) {
  const router = useRouter();
  const selectedIdRef = useRef<string | number | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markersGroupRef = useRef<MarkerClusterGroup | null>(null);
  const markerIconRef = useRef<DivIcon | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;

    void (async () => {
      await import("leaflet/dist/leaflet.css");
      await import("leaflet.markercluster/dist/MarkerCluster.css");
      await import("leaflet.markercluster/dist/MarkerCluster.Default.css");
      const L = await loadLeafletWithMarkerCluster();
      if (cancelled || !mapContainerRef.current) return;

      leafletRef.current = L;

      const markerIconHtml = renderToStaticMarkup(
        <div className="custom-marker-wrapper">
          <MapPin size={32} color="#258e15" fill="#fee2e2" strokeWidth={2} />
        </div>,
      );

      markerIconRef.current = L.divIcon({
        html: markerIconHtml,
        className: "custom-leaflet-icon",
        iconSize: [32, 32],
        iconAnchor: [16, 32],
        popupAnchor: [0, -32],
      });

      mapInstanceRef.current = L.map(mapContainerRef.current, {
        maxZoom: 19,
      }).setView([48.0196, 66.9237], 5);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(mapInstanceRef.current);

      markersGroupRef.current = L.markerClusterGroup({
        showCoverageOnHover: false,
        spiderfyOnMaxZoom: true,
        zoomToBoundsOnClick: true,
        maxClusterRadius: 72,
        removeOutsideVisibleBounds: true,
      }).addTo(mapInstanceRef.current);

      if (!cancelled) setMapReady(true);
    })();

    return () => {
      cancelled = true;
      setMapReady(false);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      markersGroupRef.current = null;
      markerIconRef.current = null;
      leafletRef.current = null;
    };
  }, []);

  /** После скрытия вкладки / bfcache / смены роута контейнер может иметь 0×0 — пересчитываем размер и кластеры */
  useEffect(() => {
    const el = mapContainerRef.current;
    if (!mapReady || !el) return;

    let rafId = 0;

    const sync = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const m = mapInstanceRef.current;
        const container = mapContainerRef.current;
        if (!m || !container?.isConnected) return;

        try {
          const pane = m.getContainer?.();
          if (!pane?.isConnected) return;
          m.invalidateSize({ animate: false });
          markersGroupRef.current?.refreshClusters();
        } catch {
          /* карта уже remove() или панели не готовы */
        }
      });
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") sync();
    };

    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => sync()) : null;
    ro?.observe(el);

    window.addEventListener("pageshow", sync);
    document.addEventListener("visibilitychange", onVisible);
    sync();

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("pageshow", sync);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [mapReady]);

  useEffect(() => {
    if (!mapReady || !mapInstanceRef.current || !markersGroupRef.current || !markerIconRef.current) return;

    const L = leafletRef.current;
    if (!L) return;

    const updateMarkers = () => {
      markersGroupRef.current?.clearLayers();

      for (const club of clubs) {
        const lat = club.latitude;
        const lng = club.longitude;

        if (lat == null || lng == null || Number.isNaN(lat) || Number.isNaN(lng)) {
          continue;
        }

        const venueLine = [club.city, club.address].filter(Boolean).join(", ") || "Адрес не указан";
        const safeName = escapeHtml(club.name);
        const safeVenue = escapeHtml(venueLine);
        const safePhone = club.contactPhone ? escapeHtml(club.contactPhone) : "";
        const safePhoneHref = club.contactPhone ? encodeURIComponent(club.contactPhone) : "";
        const popupHTML = `
                        <div style="font-family: sans-serif; min-width: 160px;">
                            <b style="font-size: 14px; color: #1e293b; display: block; margin-bottom: 8px;">${safeName}</b>

                            <div style="display: flex; align-items: flex-start; gap: 6px; margin-top: 4px; color: #64748b; font-size: 12px;">
                                <span style="color: #258e15; flex-shrink: 0;">${PinIconSvg}</span>
                                <span>${safeVenue}</span>
                            </div>

                            ${club.contactPhone ? `
                            <div style="display: flex; align-items: center; gap: 6px; margin-top: 6px; color: #3b82f6; font-size: 12px;">
                                <span style="flex-shrink: 0;">${PhoneIconSvg}</span>
                                <a href="tel:${safePhoneHref}" style="text-decoration: none; color: inherit;">${safePhone}</a>
                            </div>` : ""}

                            <div style="margin-top: 10px; padding-top: 8px; font-size: 11px; color: #94a3b8; border-top: 1px solid #f1f5f9; display: flex; align-items: center; gap: 4px;">
                                ${ClickIconSvg} Нажмите еще раз для перехода
                            </div>
                        </div>
                    `;

        const marker = L.marker([lat, lng], { icon: markerIconRef.current! })
          .bindPopup(popupHTML)
          .addTo(markersGroupRef.current!);

        marker.on("click", (e: LeafletEvent) => {
          L.DomEvent.stopPropagation(e);
          if (selectedIdRef.current === club.id) {
            router.push(`/club/${club.slug ?? club.clubId}`);
            onClubClick?.(club);
          } else {
            selectedIdRef.current = club.id;
            const map = mapInstanceRef.current;
            if (map) {
              map.flyTo([lat, lng], map.getMaxZoom(), { duration: 0.3 });
            }
            marker.openPopup();
          }
        });
      }
    };

    updateMarkers();
  }, [clubs, mapReady, router, onClubClick]);

  return (
    <div className="geocode-map">
      <style
        dangerouslySetInnerHTML={{
          __html: `
                .custom-leaflet-icon {
                    background: transparent !important;
                    border: none !important;
                }
                .custom-marker-wrapper {
                    filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
                    transition: transform 0.2s;
                }
                .custom-marker-wrapper:hover {
                    transform: scale(1.1);
                }
                .leaflet-popup-content-wrapper {
                    border-radius: 12px;
                    padding: 4px;
                }
            `,
        }}
      />
      <div
        ref={mapContainerRef}
        className="geocode-map__container"
        style={{
          width: "100%",
          height: "100%",
          borderRadius: "12px",
          overflow: "hidden",
          border: "1px solid #e2e8f0",
        }}
      />
    </div>
  );
}
