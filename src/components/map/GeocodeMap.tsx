"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation'; // Импортируем роутер
import { MapPin, Building2, Phone } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import '@/styles/map/GeocodeMap.css';

// Исправляем пути к иконкам
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34], // Чтобы попап открывался чуть выше маркера
});
L.Marker.prototype.options.icon = DefaultIcon;

interface GeocodeMapProps {
    clubs: any[];
    onClubClick?: (club: any) => void;
}

export default function GeocodeMap({ clubs, onClubClick }: GeocodeMapProps) {
    const router = useRouter();
    const [selectedClubId, setSelectedClubId] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    
    // Ссылка для отслеживания текущего ID в обработчиках Leaflet
    const selectedIdRef = useRef<any>(null);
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
        setLoading(false);

        return () => {
            if (mapInstance.current) {
                mapInstance.current.remove();
                mapInstance.current = null;
            }
        };
    }, []);

    const handleClubClick = (club: any, coords?: [number, number]) => {
        setSelectedClubId(club.id);
        onClubClick?.(club);
    };

    // Обработчик двойного клика на маркер для перехода на страницу
    const handleMarkerDoubleClick = (club: any, coords?: [number, number]) => {
        if (coords && mapInstance.current) {
            mapInstance.current.flyTo(coords, 15); // Плавный зум к клубу
        }
        onClubClick?.(club);
    };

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
                        await new Promise(r => setTimeout(r, 400)); // Небольшая задержка
                    } catch (e) { console.error(e); }
                }

                if (lat && lng) {
                    // Создаем красивый HTML для попапа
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
                        // Остановка всплытия события, чтобы не срабатывали клики по карте
                        L.DomEvent.stopPropagation(e);

                        // Проверяем: это тот же клуб, что уже выбран?
                        if (selectedIdRef.current === club.id) {
                            // ВТОРОЕ НАЖАТИЕ -> Переход
                            window.location.href = `/club/${club.id}`;
                            // onClubClick?.(club); // Вызываем только при переходе
                        } else {
                            // ПЕРВОЕ НАЖАТИЕ -> Только зум и popup, БЕЗ перехода
                            selectedIdRef.current = club.id; // Обновляем Ref немедленно
                            setSelectedClubId(club.id);      // Обновляем стейт для синхронизации
                            
                            mapInstance.current?.flyTo([lat, lng], 15, {
                                duration: 1.5
                            });
                            
                            marker.openPopup();
                            // НЕ вызываем onClubClick здесь - только показываем инфо
                        }
                    });
                }
            }
        };

        updateMarkers();
    }, [clubs, router]);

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