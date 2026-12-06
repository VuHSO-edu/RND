import React, { useState, useEffect, useRef, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, Layers, Landmark } from 'lucide-react';
import { CraftVillage, createVillage, createProduct } from '../../../services/heritageApi';
import { uploadImageToMinio } from '../../../services/storageApi';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { ImageUploadDropzone } from '../../../components/ui/ImageUploadDropzone';
import { Input } from '../../../components/ui/Input';
import { MapCoordinatePicker } from './MapCoordinatePicker';

interface HeritageDataEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  villages: CraftVillage[];
  initialMode?: 'PRODUCT' | 'VILLAGE';
}

export const HeritageDataEntryModal: React.FC<HeritageDataEntryModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  villages,
  initialMode = 'PRODUCT',
}) => {
  const { t } = useTranslation('discovery');
  const formRef = useRef<HTMLFormElement>(null);
  const villageSelectId = useId();
  const prodDescId = useId();
  const regionSelectId = useId();
  const vHistoryId = useId();

  const [mode, setMode] = useState<'PRODUCT' | 'VILLAGE'>(initialMode);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isDirty, setIsDirty] = useState(false);

  const [prodName, setProdName] = useState('');
  const [prodSlug, setProdSlug] = useState('');
  const [villageId, setVillageId] = useState<number>(villages[0]?.id || 1);
  const [price, setPrice] = useState('4800000');
  const [material, setMaterial] = useState('Đất sét Cao Lanh, men tro trấu');
  const [dimensions, setDimensions] = useState('Cao 68cm x Đường kính 28cm');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('/images/luc-binh-men-ran-bat-trang.jpg');

  const [vName, setVName] = useState('');
  const [vSlug, setVSlug] = useState('');
  const [region, setRegion] = useState('Bac_Bo');
  const [province, setProvince] = useState('Hà Nội');
  const [foundingYear, setFoundingYear] = useState('1352');
  const [lat, setLat] = useState('20.9781');
  const [lng, setLng] = useState('105.9125');
  const [vHistory, setVHistory] = useState('');

  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setErrorMsg('');
      setIsDirty(false);
      setProdName('');
      setProdSlug('');
      setVName('');
      setVSlug('');
      if (villages.length > 0) setVillageId(villages[0].id);
    }
  }, [isOpen, initialMode, villages]);

  const handleDropzoneFileReady = async (compressedFile: File) => {
    try {
      setIsDirty(true);
      setUploadingImage(true);
      setUploadPercent(0);
      const res = await uploadImageToMinio(compressedFile, (percent) => {
        setUploadPercent(percent);
      });
      setImageUrl(res.fileUrl);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : t('dataEntryModal.errUpload'));
    } finally {
      setUploadingImage(false);
      setUploadPercent(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    try {
      setLoading(true);

      if (mode === 'PRODUCT') {
        const cleanName = prodName.trim();
        const cleanSlug =
          prodSlug.trim().toLowerCase() || cleanName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        if (!cleanName) {
          setErrorMsg(t('dataEntryModal.errProdName'));
          return;
        }

        await createProduct({
          name: cleanName,
          slug: cleanSlug,
          villageId,
          price: parseFloat(price) || 0,
          materialInfo: material.trim(),
          dimensions: dimensions.trim(),
          description: description.trim(),
          imageUrl: imageUrl.trim(),
          categoryId: 1,
        });
      } else {
        const cleanVName = vName.trim();
        const cleanVSlug =
          vSlug.trim().toLowerCase() || cleanVName.toLowerCase().replace(/[^a-z0-9]/g, '-');
        if (!cleanVName) {
          setErrorMsg(t('dataEntryModal.errVName'));
          return;
        }

        const latNum = parseFloat(lat);
        const lngNum = parseFloat(lng);
        if (Number.isNaN(latNum) || latNum < -90 || latNum > 90) {
          setErrorMsg(t('dataEntryModal.errLat'));
          return;
        }
        if (Number.isNaN(lngNum) || lngNum < -180 || lngNum > 180) {
          setErrorMsg(t('dataEntryModal.errLng'));
          return;
        }

        await createVillage({
          name: cleanVName,
          slug: cleanVSlug,
          region,
          province: province.trim(),
          foundingYearEstimate: parseInt(foundingYear, 10) || 1200,
          latitude: latNum,
          longitude: lngNum,
          historicalSummary: vHistory.trim(),
        });
      }

      setIsDirty(false);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : t('dataEntryModal.errSave'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={mode === 'PRODUCT' ? t('dataEntryModal.productTitle') : t('dataEntryModal.villageTitle')}
      subtitle={
        mode === 'PRODUCT'
          ? t('dataEntryModal.productSubtitle')
          : t('dataEntryModal.villageSubtitle')
      }
      isDirty={isDirty}
      maxWidth="2xl"
      showFooter
      saveLoading={loading || uploadingImage}
      onSave={() => formRef.current?.requestSubmit()}
    >
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-center gap-2 p-1.5 bg-heritage-surface rounded-lg border border-heritage-border">
          <button
            type="button"
            onClick={() => {
              setMode('PRODUCT');
              setErrorMsg('');
            }}
            className={`flex-1 py-2 px-4 rounded-md text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              mode === 'PRODUCT'
                ? 'bg-heritage-indigo text-heritage-paper'
                : 'text-heritage-indigo hover:bg-heritage-surfaceElevated'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
            <span>{t('dataEntryModal.tabProduct')}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode('VILLAGE');
              setErrorMsg('');
            }}
            className={`flex-1 py-2 px-4 rounded-md text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              mode === 'VILLAGE'
                ? 'bg-heritage-indigo text-heritage-paper'
                : 'text-heritage-indigo hover:bg-heritage-surfaceElevated'
            }`}
          >
            <Landmark className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
            <span>{t('dataEntryModal.tabVillage')}</span>
          </button>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="p-3.5 bg-heritage-dangerTint border border-heritage-dangerBorder rounded-lg text-heritage-danger text-xs flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-medium">{errorMsg}</span>
          </div>
        )}

        {mode === 'PRODUCT' ? (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('dataEntryModal.prodName')}
                required
                placeholder={t('dataEntryModal.prodNamePlaceholder')}
                value={prodName}
                onChange={(e) => {
                  setProdName(e.target.value);
                  setIsDirty(true);
                }}
                autoFocus
              />

              <Input
                label={t('dataEntryModal.prodSlug')}
                required
                placeholder={t('dataEntryModal.prodSlugPlaceholder')}
                value={prodSlug}
                onChange={(e) => {
                  setProdSlug(e.target.value);
                  setIsDirty(true);
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor={villageSelectId}
                  className="text-[13px] font-sans font-bold text-heritage-inkDark block"
                >
                  {t('dataEntryModal.villageSelect')}
                </label>
                <select
                  id={villageSelectId}
                  value={villageId}
                  onChange={(e) => {
                    setVillageId(parseInt(e.target.value, 10));
                    setIsDirty(true);
                  }}
                  className="w-full px-3.5 py-2.5 text-[13px] font-sans font-semibold rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo focus:border-heritage-indigo transition-colors"
                >
                  {villages.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} ({v.province})
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label={t('dataEntryModal.priceLabel')}
                type="number"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  setIsDirty(true);
                }}
                className="text-right tabular-nums"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('dataEntryModal.materialLabel')}
                value={material}
                onChange={(e) => {
                  setMaterial(e.target.value);
                  setIsDirty(true);
                }}
              />

              <Input
                label={t('dataEntryModal.dimensionsLabel')}
                value={dimensions}
                onChange={(e) => {
                  setDimensions(e.target.value);
                  setIsDirty(true);
                }}
              />
            </div>

            <ImageUploadDropzone
              onFileReady={handleDropzoneFileReady}
              previewUrl={imageUrl}
              isUploading={uploadingImage}
              uploadPercent={uploadPercent}
              onClearPreview={() => {
                setImageUrl('');
                setIsDirty(true);
              }}
              label={t('dataEntryModal.imageLabel')}
              helperText={t('dataEntryModal.imageHelper')}
            />

            <div className="space-y-1.5">
              <label
                htmlFor={prodDescId}
                className="text-[13px] font-sans font-bold text-heritage-inkDark block"
              >
                {t('dataEntryModal.descLabel')}
              </label>
              <textarea
                id={prodDescId}
                rows={3}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setIsDirty(true);
                }}
                placeholder={t('dataEntryModal.descPlaceholder')}
                className="w-full px-3.5 py-2.5 text-[13px] font-sans font-semibold rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo focus:border-heritage-indigo transition-colors"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label={t('dataEntryModal.vName')}
                required
                value={vName}
                onChange={(e) => {
                  setVName(e.target.value);
                  setIsDirty(true);
                }}
                autoFocus
              />

              <Input
                label={t('dataEntryModal.vSlug')}
                required
                value={vSlug}
                onChange={(e) => {
                  setVSlug(e.target.value);
                  setIsDirty(true);
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor={regionSelectId}
                  className="text-[13px] font-sans font-bold text-heritage-inkDark block"
                >
                  {t('dataEntryModal.region')}
                </label>
                <select
                  id={regionSelectId}
                  value={region}
                  onChange={(e) => {
                    setRegion(e.target.value);
                    setIsDirty(true);
                  }}
                  className="w-full px-3.5 py-2.5 text-[13px] font-sans font-semibold rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo focus:border-heritage-indigo transition-colors"
                >
                  <option value="Bac_Bo">{t('map.regionNames.Bac_Bo')}</option>
                  <option value="Trung_Bo">{t('map.regionNames.Trung_Bo')}</option>
                  <option value="Tay_Nguyen">{t('map.regionNames.Tay_Nguyen')}</option>
                  <option value="Nam_Bo">{t('map.regionNames.Nam_Bo')}</option>
                </select>
              </div>

              <Input
                label={t('dataEntryModal.province')}
                value={province}
                onChange={(e) => {
                  setProvince(e.target.value);
                  setIsDirty(true);
                }}
              />

              <Input
                label={t('dataEntryModal.foundingYear')}
                type="number"
                value={foundingYear}
                onChange={(e) => {
                  setFoundingYear(e.target.value);
                  setIsDirty(true);
                }}
                className="text-right tabular-nums"
              />
            </div>

            <MapCoordinatePicker
              latitude={lat}
              longitude={lng}
              onChange={(newLat, newLng) => {
                setLat(String(newLat));
                setLng(String(newLng));
                setIsDirty(true);
              }}
              label={t('dataEntryModal.coordLabel')}
              helperText={t('dataEntryModal.coordHelper')}
            />

            <div className="space-y-1.5">
              <label
                htmlFor={vHistoryId}
                className="text-[13px] font-sans font-bold text-heritage-inkDark block"
              >
                {t('dataEntryModal.vHistory')}
              </label>
              <textarea
                id={vHistoryId}
                rows={3}
                value={vHistory}
                onChange={(e) => {
                  setVHistory(e.target.value);
                  setIsDirty(true);
                }}
                placeholder={t('dataEntryModal.vHistoryPlaceholder')}
                className="w-full px-3.5 py-2.5 text-[13px] font-sans font-semibold rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo focus:border-heritage-indigo transition-colors"
              />
            </div>
          </div>
        )}
      </form>
    </HeritageModal>
  );
};
