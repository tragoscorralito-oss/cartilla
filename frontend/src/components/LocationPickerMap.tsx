import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, ExternalLink, Check } from 'lucide-react';

interface LocationPickerMapProps {
  street: string;
  number: string;
  onLocationSelect: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
}

// Default center: Corralito, Córdoba, Argentina
const CORRALITO_LAT = -32.0306;
const CORRALITO_LNG = -64.1950;

export const LocationPickerMap: React.FC<LocationPickerMapProps> = ({
  street,
  number,
  onLocationSelect,
  initialLat,
  initialLng,
}) => {
  const [lat, setLat] = useState<number>(initialLat || CORRALITO_LAT);
  const [lng, setLng] = useState<number>(initialLng || CORRALITO_LNG);
  const [isLocating, setIsLocating] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  // Synchronize when coordinates change
  const handleSetCoords = (newLat: number, newLng: number) => {
    setLat(newLat);
    setLng(newLng);
    setConfirmed(true);
    onLocationSelect(newLat, newLng);
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Tu navegador no soporta geolocalización.');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        handleSetCoords(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => {
        setIsLocating(false);
        console.warn('Geolocation error:', err);
        alert('No pudimos acceder a tu ubicación automáticamente. Podés ajustar el mapa o indicar tu dirección.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // If user enters street and number, allow search in Corralito
  const handleGeocodeAddress = () => {
    if (!street) return;
    const query = encodeURIComponent(`${street} ${number || ''}, Corralito, Córdoba, Argentina`);
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}`)
      .then((res) => res.json())
      .then((data) => {
        if (data && data.length > 0) {
          const first = data[0];
          handleSetCoords(parseFloat(first.lat), parseFloat(first.lon));
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (street && number) {
      handleGeocodeAddress();
    }
  }, [street, number]);

  // OpenStreetMap embed URL with bounding box around coordinates
  const delta = 0.005;
  const bbox = `${lng - delta},${lat - delta},${lng + delta},${lat + delta}`;
  const mapEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  const googleMapsUrl = `https://maps.google.com/?q=${lat},${lng}`;

  return (
    <div className="space-y-3 p-4 rounded-2xl bg-[#141422] border border-purple-500/30">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-bold text-white uppercase tracking-wider">
            Ubicación en el Mapa (Corralito)
          </span>
        </div>

        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={isLocating}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-950/80 hover:bg-purple-900 border border-purple-500/40 text-purple-200 text-xs font-semibold transition"
        >
          <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
          <span>{isLocating ? 'Detectando GPS...' : 'Usar mi ubicación actual'}</span>
        </button>
      </div>

      <p className="text-[11px] text-zinc-400">
        Verificá que el punto en el mapa coincida con tu domicilio para que el repartidor llegue con precisión.
      </p>

      {/* Interactive Map Frame */}
      <div className="relative w-full h-52 rounded-xl overflow-hidden border border-zinc-700/80 bg-zinc-900 shadow-inner">
        <iframe
          title="Mapa de Entrega"
          width="100%"
          height="100%"
          frameBorder="0"
          scrolling="no"
          marginHeight={0}
          marginWidth={0}
          src={mapEmbedUrl}
          className="w-full h-full opacity-90 hover:opacity-100 transition"
        />

        {/* Floating coords pill */}
        <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-purple-500/40 text-[10px] text-purple-200 font-mono flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Lat: {lat.toFixed(5)}, Lng: {lng.toFixed(5)}</span>
        </div>

        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/80 hover:bg-black text-zinc-300 hover:text-white border border-zinc-700 text-[11px] flex items-center gap-1 transition"
          title="Abrir en Google Maps"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span className="text-[10px] hidden sm:inline">Google Maps</span>
        </a>
      </div>

      <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1">
        <span>📍 Corralito, Córdoba</span>
        {confirmed && (
          <span className="text-emerald-400 font-semibold flex items-center gap-1">
            <Check className="w-3.5 h-3.5" /> Coordenadas fijadas para el pedido
          </span>
        )}
      </div>
    </div>
  );
};
