import React, { useState, useEffect, useCallback, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from 'antd';
import {
  PackageCheck,
  Layers,
  CheckCircle,
  XCircle,
  ExternalLink,
  Plus,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { apiClient } from '../../../services/apiClient';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { Button } from '../../../components/ui/Button';

const HERITAGE_MODAL_OK_PROPS = {
  style: {
    backgroundColor: 'var(--color-primary)',
    borderColor: 'var(--color-primary)',
    color: 'var(--color-ink-inverse)',
  },
} as const;

interface ProductBatch {
  id: number;
  batchCode: string;
  quantity: number;
  approvalStatus: string;
  rejectionReason?: string;
  onchainStatus: string;
  merkleRootHash?: string;
  blockchainTxHash?: string;
  blockchainNetwork?: string;
  blockNumber?: number;
  batchNotes?: string;
  createdAt: string;
  product?: {
    id: number;
    name: string;
    skuCode: string;
    coverImageUrl?: string;
  };
}

interface BatchPassportSummary {
  id: number;
  passportCode: string;
  serialNumber?: string;
  verificationHash?: string;
}

interface BatchManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  villageId?: number;
  products?: Array<{ id: number; name: string; skuCode?: string }>;
}

export const BatchManagementModal: React.FC<BatchManagementModalProps> = ({
  isOpen,
  onClose,
  villageId = 1,
  products = [],
}) => {
  const { t } = useTranslation('discovery');
  const skuSelectId = useId();
  const qtyInputId = useId();
  const notesInputId = useId();
  const rejectReasonId = useId();

  const [batches, setBatches] = useState<ProductBatch[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedBatch, setSelectedBatch] = useState<ProductBatch | null>(null);
  const [passports, setPassports] = useState<BatchPassportSummary[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const [productId, setProductId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number>(50);
  const [batchNotes, setBatchNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [rejectingBatchId, setRejectingBatchId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadBatches = useCallback(async () => {
    try {
      setLoadError(null);
      const res = await apiClient.get<unknown, { data?: ProductBatch[] }>(
        `/villages/batches?villageId=${villageId}`
      );
      if (Array.isArray(res?.data)) {
        setBatches(res.data);
      }
    } catch {
      setLoadError(t('batchModal.errLoad'));
    }
  }, [villageId, t]);

  useEffect(() => {
    if (isOpen) {
      loadBatches();
      if (products.length > 0 && !productId) {
        setProductId(products[0].id);
      }
    }
  }, [isOpen, loadBatches, products, productId]);

  const loadPassports = async (batch: ProductBatch) => {
    setSelectedBatch(batch);
    try {
      const res = await apiClient.get<unknown, { data?: BatchPassportSummary[] }>(
        `/villages/batches/${batch.id}/passports`
      );
      if (Array.isArray(res?.data)) {
        setPassports(res.data);
      }
    } catch (err: unknown) {
      Modal.error({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: HERITAGE_MODAL_OK_PROPS,
        content: err instanceof Error ? err.message : t('batchModal.errLoad'),
      });
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      Modal.warning({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: HERITAGE_MODAL_OK_PROPS,
        content: t('batchModal.errSelectSku'),
      });
      return;
    }
    setIsSubmitting(true);
    try {
      await apiClient.post('/villages/passports/batch-generate', {
        productId: Number(productId),
        quantity: Number(quantity),
        batchNotes: batchNotes.trim() || undefined,
      });
      Modal.success({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: HERITAGE_MODAL_OK_PROPS,
        content: t('batchModal.msgCreated'),
      });
      setIsCreating(false);
      setBatchNotes('');
      loadBatches();
    } catch (err: unknown) {
      Modal.error({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: HERITAGE_MODAL_OK_PROPS,
        content: err instanceof Error ? err.message : t('batchModal.errCreate'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewBatch = async (batchId: number, approved: boolean, reason?: string) => {
    try {
      await apiClient.put(`/villages/batches/${batchId}/review`, {
        approved,
        rejectionReason: reason?.trim(),
      });
      Modal.success({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: HERITAGE_MODAL_OK_PROPS,
        content: approved ? t('batchModal.msgApproved') : t('batchModal.msgRejected'),
      });
      setRejectingBatchId(null);
      setRejectionReason('');
      loadBatches();
      if (selectedBatch?.id === batchId) {
        const updatedRes = await apiClient.get<unknown, { data?: BatchPassportSummary[] }>(
          `/villages/batches/${batchId}/passports`
        );
        if (Array.isArray(updatedRes?.data)) setPassports(updatedRes.data);
      }
    } catch (err: unknown) {
      Modal.error({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: HERITAGE_MODAL_OK_PROPS,
        content: err instanceof Error ? err.message : t('batchModal.errReview'),
      });
    }
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={t('batchModal.title')}
      subtitle={t('batchModal.subtitle')}
      isDirty={isCreating && Boolean(batchNotes.trim())}
      maxWidth="4xl"
    >
      <div className="space-y-6 font-sans">
        {/* Thanh tác vụ */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-heritage-surfaceElevated p-4 rounded-lg border border-heritage-border">
          <div>
            <h3 className="font-bold text-sm text-heritage-indigo flex items-center gap-2">
              <PackageCheck className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
              <span>{t('batchModal.listHeading')}</span>
              <span className="px-2 py-0.5 rounded text-xs font-bold bg-heritage-bronze/15 text-heritage-red tabular-nums">
                {t('batchModal.batchCount', { count: batches.length })}
              </span>
            </h3>
            <p className="text-xs text-heritage-subtext mt-0.5">{t('batchModal.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsCreating(!isCreating)}
            className={`flex items-center gap-2 px-5 py-2.5 font-bold text-xs rounded-lg transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red focus-visible:ring-offset-2 ${
              isCreating
                ? 'bg-heritage-surface text-heritage-inkDark hover:bg-heritage-border/60 border border-heritage-border'
                : 'bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper'
            }`}
          >
            <Plus
              className={`w-4 h-4 transition-transform motion-reduce:transition-none ${isCreating ? 'rotate-45' : ''}`}
              aria-hidden="true"
            />
            <span>{isCreating ? t('batchModal.closeFormBtn') : t('batchModal.newBatchBtn')}</span>
          </button>
        </div>

        {loadError && (
          <div
            role="alert"
            className="p-3 bg-heritage-dangerTint border border-heritage-dangerBorder rounded-lg text-xs text-heritage-danger flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{loadError}</span>
          </div>
        )}

        {/* Form Tạo Lô Mới */}
        {isCreating && (
          <form
            onSubmit={handleCreateBatch}
            className="bg-heritage-surfaceElevated p-6 rounded-lg border border-heritage-border space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-heritage-border">
              <h4 className="font-bold text-xs text-heritage-red flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-heritage-red shrink-0" aria-hidden="true" />
                <span>{t('batchModal.formHeading')}</span>
              </h4>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-heritage-paperWarm text-heritage-indigo border border-heritage-border">
                {t('batchModal.merkleStandard')}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor={skuSelectId} className="block text-[13px] font-bold text-heritage-inkDark mb-1.5">
                  {t('batchModal.skuLabel')}{' '}
                  <span className="text-heritage-danger" aria-hidden="true">
                    *
                  </span>
                </label>
                <select
                  id={skuSelectId}
                  value={productId}
                  onChange={(e) => setProductId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full h-10 px-3 border border-heritage-border rounded-lg text-[13px] text-heritage-indigo font-semibold bg-heritage-surfaceElevated"
                  required
                >
                  <option value="">{t('batchModal.skuPlaceholder')}</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.skuCode})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor={qtyInputId} className="text-[13px] font-bold text-heritage-inkDark">
                    {t('batchModal.quantityLabel')}{' '}
                    <span className="text-heritage-danger" aria-hidden="true">
                      *
                    </span>
                  </label>
                  <span className="text-xs text-heritage-subtext">{t('batchModal.quantityLimit')}</span>
                </div>
                <input
                  id={qtyInputId}
                  type="number"
                  min={1}
                  max={1000}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                  className="w-full h-10 px-3 border border-heritage-border rounded-lg text-[13px] text-heritage-indigo font-semibold tabular-nums bg-heritage-surfaceElevated"
                  required
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[10, 25, 50, 100, 250, 500].map((qty) => (
                    <button
                      key={qty}
                      type="button"
                      onClick={() => setQuantity(qty)}
                      className={`text-xs px-2.5 py-1 rounded border font-medium transition-colors cursor-pointer tabular-nums ${
                        quantity === qty
                          ? 'bg-heritage-red text-heritage-paper border-heritage-red'
                          : 'bg-heritage-surface hover:bg-heritage-border/50 text-heritage-inkDark border-heritage-border'
                      }`}
                    >
                      {t('batchModal.temUnit', { count: qty })}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor={notesInputId} className="block text-[13px] font-bold text-heritage-inkDark mb-1.5">
                {t('batchModal.notesLabel')}
              </label>
              <textarea
                id={notesInputId}
                rows={2}
                value={batchNotes}
                onChange={(e) => setBatchNotes(e.target.value)}
                placeholder={t('batchModal.notesPlaceholder')}
                className="w-full p-3 border border-heritage-border rounded-lg text-[13px] text-heritage-indigo font-semibold bg-heritage-surfaceElevated"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-heritage-border">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-5 py-2 rounded-lg text-base font-semibold text-heritage-inkDark bg-heritage-surface hover:bg-heritage-border/60 border border-heritage-border transition-colors cursor-pointer"
              >
                {t('common.button.cancel', { ns: 'translation' })}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper rounded-lg text-base font-bold transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <span>
                  {isSubmitting
                    ? t('modal.saving', { ns: 'translation' })
                    : t('common.button.save', { ns: 'translation' })}
                </span>
              </button>
            </div>
          </form>
        )}

        {/* Danh Sách Các Lô Hàng */}
        <div className="space-y-3">
          {batches.length === 0 ? (
            <div className="p-8 bg-heritage-surfaceElevated rounded-lg border border-heritage-border text-center text-heritage-subtext text-xs">
              {t('batchModal.emptyBatches')}
            </div>
          ) : (
            batches.map((b) => (
              <div
                key={b.id}
                className="bg-heritage-surfaceElevated p-5 rounded-lg border border-heritage-border space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-heritage-border">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-heritage-indigo font-mono">{b.batchCode}</span>
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded ${
                          b.approvalStatus === 'APPROVED'
                            ? 'bg-heritage-success/15 text-heritage-success'
                            : b.approvalStatus === 'REJECTED'
                              ? 'bg-heritage-dangerTint text-heritage-danger'
                              : 'bg-heritage-bronze/15 text-heritage-bronze'
                        }`}
                      >
                        {b.approvalStatus === 'APPROVED'
                          ? t('batchModal.statusApproved')
                          : b.approvalStatus === 'REJECTED'
                            ? t('batchModal.statusRejected')
                            : t('batchModal.statusPending')}
                      </span>
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded ${
                          b.onchainStatus === 'CONFIRMED'
                            ? 'bg-heritage-indigo/10 text-heritage-indigo'
                            : 'bg-heritage-surface text-heritage-subtext'
                        }`}
                      >
                        {b.onchainStatus === 'CONFIRMED'
                          ? t('batchModal.onchainConfirmed')
                          : t('batchModal.onchainStatus', { status: b.onchainStatus })}
                      </span>
                    </div>
                    <p className="text-xs text-heritage-subtext mt-1 tabular-nums">
                      <strong>{b.product?.name || 'Tác phẩm truyền thống'}</strong> ({b.quantity})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {b.approvalStatus === 'PENDING' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleReviewBatch(b.id, true)}
                          className="px-3.5 py-2 bg-heritage-celadon hover:bg-heritage-celadonHover text-heritage-paper font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                        >
                          <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t('batchModal.approveBtn')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRejectingBatchId(b.id)}
                          className="px-3.5 py-2 bg-heritage-dangerTint hover:bg-heritage-danger/15 text-heritage-danger border border-heritage-dangerBorder font-bold text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t('batchModal.rejectBtn')}</span>
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      onClick={() => loadPassports(b)}
                      className="px-3.5 py-2 bg-heritage-paperWarm hover:bg-heritage-surface text-heritage-indigo font-bold text-xs rounded-lg transition-colors border border-heritage-border flex items-center gap-1.5 cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t('batchModal.viewPassportsBtn', { count: b.quantity })}</span>
                    </button>
                  </div>
                </div>

                {b.merkleRootHash && (
                  <div className="bg-heritage-paperWarm p-3 rounded-lg border border-heritage-border text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2 text-heritage-subtext">
                      <span>Merkle Root Hash (SHA-256):</span>
                      <span className="font-mono text-[11px] text-heritage-red font-bold truncate max-w-[320px]">
                        {b.merkleRootHash}
                      </span>
                    </div>
                    {b.blockchainTxHash && (
                      <div className="flex items-center justify-between gap-2 text-heritage-subtext">
                        <span>Polygon Tx Hash:</span>
                        <span className="font-mono text-[11px] text-heritage-indigo font-bold truncate max-w-[320px]">
                          {b.blockchainTxHash}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {rejectingBatchId === b.id && (
                  <div className="p-3 bg-heritage-dangerTint rounded-lg border border-heritage-dangerBorder space-y-2">
                    <label htmlFor={rejectReasonId} className="block text-xs font-bold text-heritage-danger">
                      {t('batchModal.rejectReasonLabel')}
                    </label>
                    <input
                      id={rejectReasonId}
                      type="text"
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder={t('batchModal.rejectReasonPlaceholder')}
                      className="w-full p-2 border border-heritage-dangerBorder rounded text-xs text-heritage-indigo bg-heritage-surfaceElevated"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setRejectingBatchId(null)}
                        className="px-3 py-1.5 text-base rounded bg-heritage-surface text-heritage-inkDark border border-heritage-border font-semibold cursor-pointer"
                      >
                        {t('common.button.cancel', { ns: 'translation' })}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewBatch(b.id, false, rejectionReason)}
                        className="px-4 py-1.5 text-base bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper rounded font-bold cursor-pointer"
                      >
                        {t('common.button.save', { ns: 'translation' })}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {selectedBatch && (
          <div className="bg-heritage-surfaceElevated p-5 rounded-lg border border-heritage-border space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-heritage-border">
              <h4 className="font-bold text-xs text-heritage-indigo">
                {t('batchModal.passportsTitle', {
                  code: selectedBatch.batchCode,
                  count: passports.length,
                })}
              </h4>
              <button
                type="button"
                onClick={() => setSelectedBatch(null)}
                className="text-xs text-heritage-subtext hover:text-heritage-inkDark font-bold cursor-pointer"
              >
                {t('batchModal.closeList')}
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto space-y-2">
              {passports.map((p) => (
                <div
                  key={p.id}
                  className="p-2.5 bg-heritage-paperWarm rounded border border-heritage-border flex items-center justify-between text-xs gap-2"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-heritage-indigo font-mono">
                      {p.serialNumber || p.passportCode}
                    </span>
                    <span className="text-[11px] text-heritage-subtext ml-2 font-mono">
                      {p.verificationHash?.substring(0, 16)}…
                    </span>
                    <span className="ml-2 px-1.5 py-0.5 rounded bg-heritage-success/15 text-heritage-success text-xs font-bold">
                      {t('batchModal.qrReady')}
                    </span>
                  </div>
                  <a
                    href={`/passport/${p.passportCode}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-2.5 py-1 bg-heritage-indigo hover:bg-heritage-indigoDeep text-heritage-paper rounded text-xs font-bold flex items-center gap-1 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red focus-visible:ring-offset-2"
                  >
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    <span>{t('batchModal.viewCard')}</span>
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-heritage-border flex justify-end">
          <Button variant="secondary" size="lg" onClick={onClose} className="text-base font-semibold">
            {t('common.button.cancel', { ns: 'translation' })}
          </Button>
        </div>
      </div>
    </HeritageModal>
  );
};
