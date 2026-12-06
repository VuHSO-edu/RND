import React, { useEffect, useId, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import L from 'leaflet';
import { Modal } from 'antd';
import { Crosshair, CheckCircle2, Compass } from 'lucide-react';

interface MapCoordinatePickerProps {
  latitude: number | string;
  longitude: number | string;
  onChange: (lat: number, lng: number) => void;
  label?: string;
  helperText?: string;
}

const PIN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';

export const MapCoordinatePicker: React.FC<MapCoordinatePickerProps> = ({
  latitude,
  longitude,
  onChange,
  label,
  helperText,
}) => {
  const { t } = useTranslation('discovery');
  const latInputId = useId();
  const lngInputId = useId();
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const parsedLat = parseFloat(String(latitude)) || 20.9781;
  const parsedLng = parseFloat(String(longitude)) || 105.9125;

  const [currentLat, setCurrentLat] = useState<number>(parsedLat);
  const [currentLng, setCurrentLng] = useState<number>(parsedLng);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const resolvedLabel = label ?? t('coordPicker.defaultLabel');
  const resolvedHelper = helperText ?? t('coordPicker.defaultHelper');

  useEffect(() => {
    const lat = parseFloat(String(latitude));
    const lng = parseFloat(String(longitude));
    if (!Number.isNaN(lat) && !Number.isNaN(lng) && (lat !== currentLat || lng !== currentLng)) {
      setCurrentLat(lat);
      setCurrentLng(lng);

      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      }
      if (mapInstanceRef.current) {
        mapInstanceRef.current.panTo([lat, lng]);
      }
    }
  }, [latitude, longitude, currentLat, currentLng]);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const initialLat = parseFloat(String(latitude)) || 20.9781;
    const initialLng = parseFloat(String(longitude)) || 105.9125;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 13,
      zoomControl: true,
      attributionControl: false,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      attribution: '&copy; Google Maps',
      maxZoom: 20,
    }).addTo(map);

    const pinIcon = L.divIcon({
      className: 'picker-heritage-pin',
      html: `
        <div style="
          background-color: var(--color-primary);
          color: var(--color-ink-inverse);
          width: 36px;
          height: 36px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid var(--color-surface-elevated);
          box-shadow: 0 4px 14px var(--color-shadow-lg);
          cursor: grab;
        ">
          <div style="transform: rotate(45deg); display: flex; align-items: center; justify-content: center;">${PIN_SVG}</div>
        </div>
      `,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });

    const marker = L.marker([initialLat, initialLng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    marker.bindTooltip(t('coordPicker.dragTooltip'), { permanent: false, direction: 'top' });

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      const newLat = parseFloat(pos.lat.toFixed(6));
      const newLng = parseFloat(pos.lng.toFixed(6));
      setCurrentLat(newLat);
      setCurrentLng(newLng);
      onChangeRef.current(newLat, newLng);
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      const newLat = parseFloat(e.latlng.lat.toFixed(6));
      const newLng = parseFloat(e.latlng.lng.toFixed(6));
      marker.setLatLng([newLat, newLng]);
      setCurrentLat(newLat);
      setCurrentLng(newLng);
      onChangeRef.current(newLat, newLng);
    });

    markerRef.current = marker;
    mapInstanceRef.current = map;

    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 350);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [latitude, longitude, t]);

  const handleGetMyLocation = () => {
    if (!navigator.geolocation) {
      Modal.warning({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: {
          style: {
            backgroundColor: 'var(--color-primary)',
            borderColor: 'var(--color-primary)',
            color: 'var(--color-ink-inverse)',
          },
        },
        content: t('coordPicker.unsupported'),
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(6));
        const lng = parseFloat(pos.coords.longitude.toFixed(6));
        setCurrentLat(lat);
        setCurrentLng(lng);
        onChange(lat, lng);

        if (markerRef.current) {
          markerRef.current.setLatLng([lat, lng]);
        }
        if (mapInstanceRef.current) {
          mapInstanceRef.current.flyTo([lat, lng], 15, { duration: 1.2 });
        }
        setIsLocating(false);
      },
      (err) => {
        setIsLocating(false);
        Modal.error({
          title: 'BHTT',
          zIndex: 10010,
          okButtonProps: {
            style: {
              backgroundColor: 'var(--color-primary)',
              borderColor: 'var(--color-primary)',
              color: 'var(--color-ink-inverse)',
            },
          },
          content: t('coordPicker.error', { message: err.message }),
        });
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-bold text-heritage-inkDark text-[13px] font-sans flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-heritage-red" aria-hidden="true" />
          <span>{resolvedLabel}</span>
          <span className="text-heritage-danger" aria-hidden="true">
            *
          </span>
        </span>

        <button
          type="button"
          onClick={handleGetMyLocation}
          disabled={isLocating}
          className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-heritage-indigo bg-heritage-surface hover:bg-heritage-border/50 border border-heritage-border rounded-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          <Crosshair
            className={`w-3.5 h-3.5 text-heritage-red ${isLocating ? 'motion-safe:animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>{isLocating ? t('coordPicker.locating') : t('coordPicker.myGps')}</span>
        </button>
      </div>

      <p className="text-xs text-heritage-subtext font-sans">{resolvedHelper}</p>

      <div className="relative h-[220px] w-full rounded-xl overflow-hidden border border-heritage-border bg-heritage-surface">
        <div ref={mapContainerRef} className="w-full h-full z-10" />

        <div className="absolute top-2 right-2 z-[400] bg-heritage-surfaceElevated px-3 py-1 rounded-full text-xs font-semibold text-heritage-indigo border border-heritage-border flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-heritage-success shrink-0" aria-hidden="true" />
          <span>{t('coordPicker.mapHint')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={latInputId} className="text-xs font-bold text-heritage-inkDark font-sans">
              {t('coordPicker.latLabel')}
            </label>
            <span className="text-xs text-heritage-success font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              <span>{t('coordPicker.syncedFromMap')}</span>
            </span>
          </div>
          <input
            id={latInputId}
            type="number"
            step="any"
            required
            value={Number.isNaN(currentLat) ? '' : currentLat}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setCurrentLat(val);
              if (!Number.isNaN(val)) onChange(val, currentLng);
            }}
            className="w-full px-3.5 py-2 text-[13px] rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-mono font-bold tabular-nums focus:border-heritage-indigo"
          />
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={lngInputId} className="text-xs font-bold text-heritage-inkDark font-sans">
              {t('coordPicker.lngLabel')}
            </label>
            <span className="text-xs text-heritage-success font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
              <span>{t('coordPicker.syncedFromMap')}</span>
            </span>
          </div>
          <input
            id={lngInputId}
            type="number"
            step="any"
            required
            value={Number.isNaN(currentLng) ? '' : currentLng}
            onChange={(e) => {
              const val = parseFloat(e.target.value);
              setCurrentLng(val);
              if (!Number.isNaN(val)) onChange(currentLat, val);
            }}
            className="w-full px-3.5 py-2 text-[13px] rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-mono font-bold tabular-nums focus:border-heritage-indigo"
          />
        </div>
      </div>
    </div>
  );
};
