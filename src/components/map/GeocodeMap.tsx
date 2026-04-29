"use client";

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, Phone, MousePointerClick } from "lucide-react";
import { renderToStaticMarkup } from 'react-dom/server';
import '@/styles/map/GeocodeMap.css';

interface Club {
    id: string | number;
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

// Создаем HTML-строку для иконки маркера
const markerIconHtml = renderToStaticMarkup(
    <div className="custom-marker-wrapper">
        <MapPin size={32} color="#258e15" fill="#fee2e2" strokeWidth={2} />
    </div>
);

const customMarkerIcon = L.divIcon({
    html: markerIconHtml,
    className: 'custom-leaflet-icon', // удаляем стандартные стили фона leaflet
    iconSize: [32, 32],
    iconAnchor: [16, 32], // точка, которой маркер "касается" земли (центр снизу)
    popupAnchor: [0, -32],
});

// Иконки для использования внутри попапа (как строки)
const PinIconSvg = renderToStaticMarkup(<MapPin size={14} className="inline-block mr-1" />);
const PhoneIconSvg = renderToStaticMarkup(<Phone size={14} className="inline-block mr-1" />);
const ClickIconSvg = renderToStaticMarkup(<MousePointerClick size={12} className="inline-block mr-1" />);

export default function GeocodeMap({ clubs, onClubClick }: GeocodeMapProps) {
    const router = useRouter();
    const selectedIdRef = useRef<string | number | null>(null);
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const markersGroup = useRef<L.LayerGroup | null>(null);

    useEffect(() => {
        if (!mapContainerRef.current || mapInstance.current) return;

        mapInstance.current = L.map(mapContainerRef.current).setView([48.0196, 66.9237], 5);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            noWrap: true
        }).addTo(mapInstance.current);

        markersGroup.current = L.layerGroup().addTo(mapInstance.current);

        return () => {
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }
        };
    }, []);

    useEffect(() => {
        if (!mapInstance.current || !markersGroup.current) return;

        const updateMarkers = async () => {
            markersGroup.current?.clearLayers();
            
            for (const club of clubs) {
                let lat = club.latitude;
                let lng = club.longitude;

                if (!lat || !lng) {
                    try {
                        const query = club.address || club.city || 'Астана';
                        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ', Казахстан')}&limit=1`);
                        const data = await res.json();
                        if (data[0]) {
                            lat = parseFloat(data[0].lat);
                            lng = parseFloat(data[0].lon);
                        }
                    } catch (e) { console.error(e); }
                }

                if (lat && lng) {
                    const popupHTML = `
                        <div style="font-family: sans-serif; min-width: 160px;">
                            <b style="font-size: 14px; color: #1e293b; display: block; margin-bottom: 8px;">${club.name}</b>
                            
                            <div style="display: flex; align-items: flex-start; gap: 6px; margin-top: 4px; color: #64748b; font-size: 12px;">
                                <span style="color: #258e15; flex-shrink: 0;">${PinIconSvg}</span>
                                <span>${club.address || club.city}</span>
                            </div>

                            ${club.contactPhone ? `
                            <div style="display: flex; align-items: center; gap: 6px; margin-top: 6px; color: #3b82f6; font-size: 12px;">
                                <span style="flex-shrink: 0;">${PhoneIconSvg}</span>
                                <a href="tel:${club.contactPhone}" style="text-decoration: none; color: inherit;">${club.contactPhone}</a>
                            </div>` : ''}

                            <div style="margin-top: 10px; padding-top: 8px; font-size: 11px; color: #94a3b8; border-top: 1px solid #f1f5f9; display: flex; align-items: center; gap: 4px;">
                                ${ClickIconSvg} Нажмите еще раз для перехода
                            </div>
                        </div>
                    `;

                    const marker = L.marker([lat, lng], { icon: customMarkerIcon })
                        .bindPopup(popupHTML)
                        .addTo(markersGroup.current!);

                    marker.on('click', (e) => {
                        L.DomEvent.stopPropagation(e);
                        if (selectedIdRef.current === club.id) {
                            router.push(`/club/${club.id}`);
                            onClubClick?.(club);
                        } else {
                            selectedIdRef.current = club.id;
                            mapInstance.current?.flyTo([lat!, lng!], 15, { duration: 1.2 });
                            marker.openPopup();
                        }
                    });
                }
            }
        };

        updateMarkers();
    }, [clubs, router, onClubClick]);

    return (
        <div className="geocode-map" style={{ height: '600px', width: '100%' }}>
            <style dangerouslySetInnerHTML={{ __html: `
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
            `}} />
            <div 
                ref={mapContainerRef} 
                className="geocode-map__container" 
                style={{ 
                    width: '100%', 
                    height: '100%', 
                    borderRadius: '12px', 
                    overflow: 'hidden', 
                    border: '1px solid #e2e8f0' 
                }}
            />
        </div>
    );
}