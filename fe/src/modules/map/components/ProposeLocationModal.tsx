import React, { useState, useEffect, useRef, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from 'antd';
import { toast } from 'sonner';
import { MapPin, Camera, Compass, Landmark, Building2, AlertCircle } from 'lucide-react';
import { apiClient } from '../../../services/apiClient';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { Input } from '../../../components/ui/Input';
import { MapCoordinatePicker } from './MapCoordinatePicker';

interface ProposeLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialLat?: number;
  initialLng?: number;
}

export const ProposeLocationModal: React.FC<ProposeLocationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialLat = 21.0,
  initialLng = 105.8,
}) => {
  const { t } = useTranslation('discovery');
  const formRef = useRef<HTMLFormElement>(null);
  const descId = useId();
  const imgId = useId();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('CHECKIN_POINT');
  const [latitude, setLatitude] = useState(initialLat);
  const [longitude, setLongitude] = useState(initialLng);
  const [images, setImages] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setLatitude(initialLat);
      setLongitude(initialLng);
      setTitle('');
      setDescription('');
      setImages('');
      setCategory('CHECKIN_POINT');
      setIsDirty(false);
      setErrorMsg('');
    }
  }, [isOpen, initialLat, initialLng]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setErrorMsg(t('proposeModal.nameLabel'));
      return;
    }

    setIsLoading(true);
    try {
      await apiClient.post('/map/locations/propose', {
        title: cleanTitle,
        description: description.trim(),
        category,
        latitude: Number(latitude),
        longitude: Number(longitude),
        images: images.trim() || undefined,
      });
      toast.success(t('proposeModal.successMsg'));
      setIsDirty(false);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t('proposeModal.errorMsg');
      setErrorMsg(msg);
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
        content: msg,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const CATEGORIES = [
    {
      id: 'CHECKIN_POINT',
      label: t('proposeModal.categories.CHECKIN_POINT.label'),
      desc: t('proposeModal.categories.CHECKIN_POINT.desc'),
      icon: Camera,
    },
    {
      id: 'WORKSHOP',
      label: t('proposeModal.categories.WORKSHOP.label'),
      desc: t('proposeModal.categories.WORKSHOP.desc'),
      icon: Building2,
    },
    {
      id: 'HISTORICAL_SITE',
      label: t('proposeModal.categories.HISTORICAL_SITE.label'),
      desc: t('proposeModal.categories.HISTORICAL_SITE.desc'),
      icon: Landmark,
    },
    {
      id: 'VILLAGE_OFFICIAL',
      label: t('proposeModal.categories.VILLAGE_OFFICIAL.label'),
      desc: t('proposeModal.categories.VILLAGE_OFFICIAL.desc'),
      icon: Compass,
    },
  ];

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('proposeModal.title')}
      subtitle={t('proposeModal.subtitle')}
      isDirty={isDirty}
      maxWidth="xl"
      showFooter
      saveLoading={isLoading}
      onSave={() => formRef.current?.requestSubmit()}
    >
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-4 text-heritage-ink font-sans">
        {errorMsg && (
          <div
            role="alert"
            className="p-3 bg-heritage-dangerTint border border-heritage-dangerBorder rounded-lg text-heritage-danger text-xs flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-medium">{errorMsg}</span>
          </div>
        )}

        <Input
          label={t('proposeModal.nameLabel')}
          required
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setIsDirty(true);
          }}
          placeholder={t('proposeModal.namePlaceholder')}
          autoFocus
        />

        <div>
          <span className="block text-[13px] font-bold text-heritage-inkDark mb-2">
            {t('proposeModal.categoryLabel')}{' '}
            <span className="text-heritage-danger" aria-hidden="true">
              *
            </span>
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {CATEGORIES.map((cat) => {
              const IconComp = cat.icon;
              const isActive = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setCategory(cat.id);
                    setIsDirty(true);
                  }}
                  className={`p-3 rounded-xl border-2 cursor-pointer transition-colors flex items-start gap-2.5 text-left ${
                    isActive
                      ? 'border-heritage-red bg-heritage-red/5'
                      : 'border-heritage-border hover:border-heritage-bronze bg-heritage-surfaceElevated'
                  }`}
                >
                  <IconComp
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      isActive ? 'text-heritage-red' : 'text-heritage-indigo'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="block min-w-0">
                    <span className="font-bold text-xs text-heritage-indigo block">{cat.label}</span>
                    <span className="text-xs text-heritage-subtext mt-0.5 block">{cat.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <MapCoordinatePicker
          latitude={latitude}
          longitude={longitude}
          onChange={(newLat, newLng) => {
            setLatitude(newLat);
            setLongitude(newLng);
            setIsDirty(true);
          }}
          label={t('proposeModal.coordLabel')}
          helperText={t('proposeModal.coordHelper')}
        />

        <div>
          <label htmlFor={descId} className="block text-[13px] font-bold text-heritage-inkDark mb-1.5">
            {t('proposeModal.descLabel')}
          </label>
          <textarea
            id={descId}
            rows={2}
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setIsDirty(true);
            }}
            placeholder={t('proposeModal.descPlaceholder')}
            className="w-full px-4 py-2 text-heritage-indigo font-semibold bg-heritage-surfaceElevated border border-heritage-border rounded-lg text-sm focus:border-heritage-indigo"
          />
        </div>

        <div>
          <label htmlFor={imgId} className="block text-[13px] font-bold text-heritage-inkDark mb-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-heritage-indigo" aria-hidden="true" />
            <span>{t('proposeModal.imageLabel')}</span>
          </label>
          <input
            id={imgId}
            type="text"
            value={images}
            onChange={(e) => {
              setImages(e.target.value);
              setIsDirty(true);
            }}
            placeholder="https://..."
            className="w-full px-4 py-2.5 text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg text-sm focus:border-heritage-indigo"
          />
        </div>
      </form>
    </HeritageModal>
  );
};
