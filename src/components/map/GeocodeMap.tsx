"use client";

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@/styles/map/GeocodeMap.css';

// Определяем интерфейс клуба на основе используемых полей
interface Club {
    id: string | number;
    name: string;
    latitude?: number;
    longitude?: number;
    address?: string;
    city?: string;
    contactPhone?: string;
}

// Исправляем пути к иконкам
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
});
L.Marker.prototype.options.icon = DefaultIcon;

interface GeocodeMapProps {
    clubs: Club[];
    onClubClick?: (club: Club) => void;
}

export default function GeocodeMap({ clubs, onClubClick }: GeocodeMapProps) {
    const router = useRouter();
    
    // Типизируем Ref (ID может быть строкой или числом)
    const selectedIdRef = useRef<string | number | null>(null);
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<L.Map | null>(null);
    const markersGroup = useRef<L.LayerGroup | null>(null);

    // 1. Инициализация карты
    useEffect(() => {
        if (!mapContainerRef.current || mapInstance.current) return;

        mapInstance.current = L.map(mapContainerRef.current).setView([48.0196, 66.9237], 5);

        const worldBounds: [[number, number], [number, number]] = [
            [-90, -180],
            [90, 180]
        ];
        
        mapInstance.current.setMaxBounds(worldBounds);
        mapInstance.current.setMinZoom(2);
        mapInstance.current.setMaxZoom(18);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            bounds: worldBounds,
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

    // 2. Установка маркеров с логикой двойного клика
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
                        await new Promise(r => setTimeout(r, 400)); // Небольшая задержка для API
                    } catch (e) { console.error(e); }
                }

                if (lat && lng) {
                    const popupHTML = `
                        <div style="font-family: sans-serif; padding: 5px;">
                            <b style="font-size: 14px; color: #1e293b;">${club.name}</b><br/>
                            <div style="display: flex; align-items: center; gap: 4px; margin-top: 5px; color: #64748b; font-size: 12px;">
                                📍 ${club.address || club.city}
                            </div>
                            ${club.contactPhone ? `
                            <div style="display: flex; align-items: center; gap: 4px; margin-top: 3px; color: #3b82f6; font-size: 12px;">
                                📞 ${club.contactPhone}
                            </div>` : ''}
                            <div style="margin-top: 8px; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; pt: 4px;">
                                Нажмите еще раз для перехода
                            </div>
                        </div>
                    `;

                    const marker = L.marker([lat, lng])
                        .bindPopup(popupHTML)
                        .addTo(markersGroup.current!);

                    marker.on('click', (e) => {
                        L.DomEvent.stopPropagation(e);

                        if (selectedIdRef.current === club.id) {
                            // ВТОРОЕ НАЖАТИЕ -> Переход
                            // Используем router.push вместо window.location для SPA поведения
                            router.push(`/club/${club.id}`);
                            onClubClick?.(club);
                        } else {
                            // ПЕРВОЕ НАЖАТИЕ -> Только зум
                            selectedIdRef.current = club.id;
                            
                            mapInstance.current?.flyTo([lat!, lng!], 15, {
                                duration: 1.5
                            });
                            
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