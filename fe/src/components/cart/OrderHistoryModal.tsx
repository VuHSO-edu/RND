import React, { useState, useEffect, useId, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';
import {
  Package,
  ShieldCheck,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  QrCode,
  XCircle,
  Truck,
  RefreshCw,
} from 'lucide-react';
import { HeritageModal } from '../ui/HeritageModal';
import { orderApi, OrderDto } from '../../services/orderApi';

interface OrderHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onViewQr?: (order: OrderDto) => void;
}

export const OrderHistoryModal: React.FC<OrderHistoryModalProps> = ({
  isOpen,
  onClose,
  onViewQr,
}) => {
  const { t } = useTranslation('commerce');
  const disputeReasonId = useId();
  const evidenceUrlId = useId();
  const cancelReasonId = useId();

  const [orders, setOrders] = useState<OrderDto[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderDto | null>(null);

  // Dispute modal sub-state
  const [isDisputeOpen, setIsDisputeOpen] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');
  const [evidenceUrl, setEvidenceUrl] = useState('');
  const [disputeError, setDisputeError] = useState<string | null>(null);
  const [isSubmittingDispute, setIsSubmittingDispute] = useState(false);

  // Cancel order modal sub-state
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isSubmittingCancel, setIsSubmittingCancel] = useState(false);

  // VietQR modal sub-state
  const [qrModalOrder, setQrModalOrder] = useState<OrderDto | null>(null);

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const data = await orderApi.getMyOrders();
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message ? err.message : t('orderHistory.emptyDesc');
      setFetchError(msg);
      setOrders([]);
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (isOpen) {
      void fetchOrders();
    }
  }, [isOpen, fetchOrders]);

  const handleOpenDispute = (order: OrderDto) => {
    setSelectedOrder(order);
    setDisputeReason('');
    setEvidenceUrl('');
    setDisputeError(null);
    setIsDisputeOpen(true);
  };

  const handleOpenCancel = (order: OrderDto) => {
    setSelectedOrder(order);
    setCancelReason('');
    setCancelError(null);
    setIsCancelOpen(true);
  };

  const handleSubmitDispute = async () => {
    if (!selectedOrder) return;
    if (!disputeReason.trim()) {
      const msg = t('validation.required', { field: t('orderHistory.disputeReasonLabel') });
      setDisputeError(msg);
      toast.error(msg);
      return;
    }

    setDisputeError(null);
    setIsSubmittingDispute(true);
    try {
      await orderApi.disputeEscrow(
        selectedOrder.id,
        disputeReason.trim(),
        evidenceUrl.trim() || undefined
      );
      toast.success(t('orderHistory.disputeSuccess'));
      setIsDisputeOpen(false);
      void fetchOrders();
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message ? err.message : t('orderHistory.disputeError');
      setDisputeError(message);
      toast.error(message);
    } finally {
      setIsSubmittingDispute(false);
    }
  };

  const handleSubmitCancel = async () => {
    if (!selectedOrder) return;
    if (!cancelReason.trim()) {
      const msg = t('validation.required', { field: t('orderHistory.cancelReasonLabel') });
      setCancelError(msg);
      toast.error(msg);
      return;
    }

    setCancelError(null);
    setIsSubmittingCancel(true);
    try {
      await orderApi.cancelOrder(selectedOrder.id, cancelReason.trim());
      toast.success(t('orderHistory.cancelSuccess'));
      setIsCancelOpen(false);
      void fetchOrders();
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message ? err.message : t('orderHistory.cancelError');
      setCancelError(message);
      toast.error(message);
    } finally {
      setIsSubmittingCancel(false);
    }
  };

  const getShippingBadge = (status: string) => {
    switch (status) {
      case 'PREPARING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-heritage-bronze/10 text-heritage-bronze border border-heritage-bronze/35">
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('orderHistory.shipping.PREPARING')}</span>
          </span>
        );
      case 'CRAFTING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-heritage-indigo/10 text-heritage-indigo border border-heritage-indigo/25">
            <RotateCcw className="w-3.5 h-3.5 motion-safe:animate-spin" aria-hidden="true" />
            <span>{t('orderHistory.shipping.CRAFTING')}</span>
          </span>
        );
      case 'SHIPPED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-heritage-celadon/10 text-heritage-celadon border border-heritage-celadon/30">
            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('orderHistory.shipping.SHIPPED')}</span>
          </span>
        );
      case 'DELIVERED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-heritage-success/10 text-heritage-success border border-heritage-success/30">
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('orderHistory.shipping.DELIVERED')}</span>
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-heritage-surface text-heritage-subtext border border-heritage-border">
            <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('orderHistory.shipping.CANCELLED')}</span>
          </span>
        );
      default:
        return <span className="text-xs text-heritage-subtext">{status}</span>;
    }
  };

  const getEscrowBadge = (escrowStatus: string, isDisputed?: boolean) => {
    if (isDisputed || escrowStatus === 'DISPUTED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-heritage-danger/10 text-heritage-danger border border-heritage-danger/30">
          <AlertTriangle className="w-3.5 h-3.5 text-heritage-danger" aria-hidden="true" />
          <span>{t('orderHistory.escrow.DISPUTED')}</span>
        </span>
      );
    }
    if (escrowStatus === 'RELEASED') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-heritage-celadon/10 text-heritage-celadon border border-heritage-celadon/30">
          <ShieldCheck className="w-3.5 h-3.5 text-heritage-celadon" aria-hidden="true" />
          <span>{t('orderHistory.escrow.RELEASED')}</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-heritage-bronze/10 text-heritage-bronze border border-heritage-bronze/35">
        <ShieldCheck className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
        <span>{t('orderHistory.escrow.HOLDING')}</span>
      </span>
    );
  };

  return (
    <>
      <HeritageModal
        isOpen={isOpen}
        onClose={onClose}
        title={t('orderHistory.title')}
        subtitle={t('orderHistory.subtitle')}
        maxWidth="3xl"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-heritage-border">
            <span className="text-xs font-bold text-heritage-subtext tabular-nums">
              {t('orderHistory.listCount', { count: orders.length })}
            </span>
            <button
              type="button"
              onClick={() => void fetchOrders()}
              aria-label={t('orderHistory.refreshAria')}
              title={t('orderHistory.refreshAria')}
              className="p-1.5 text-heritage-subtext hover:text-heritage-indigo rounded-lg hover:bg-heritage-surface transition-colors cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? 'motion-safe:animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          </div>

          {fetchError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-dangerTint border border-heritage-dangerBorder text-xs font-semibold text-heritage-danger flex items-center justify-between gap-3"
            >
              <span>{fetchError}</span>
              <button
                type="button"
                onClick={() => void fetchOrders()}
                className="px-2.5 py-1 rounded bg-heritage-surfaceElevated border border-heritage-border text-heritage-indigo text-xs font-bold cursor-pointer"
              >
                {t('orderHistory.refreshAria')}
              </button>
            </div>
          )}

          {isLoading ? (
            <div role="status" className="py-12 text-center text-heritage-subtext text-sm">
              {t('orderHistory.loading')}
            </div>
          ) : orders.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <Package className="w-12 h-12 text-heritage-borderStrong mx-auto" aria-hidden="true" />
              <p className="text-sm font-semibold text-heritage-indigo">
                {t('orderHistory.emptyTitle')}
              </p>
              <p className="text-xs text-heritage-subtext max-w-md mx-auto">
                {t('orderHistory.emptyDesc')}
              </p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-heritage-surfaceElevated border border-heritage-border rounded-xl p-4 space-y-3 hover:border-heritage-borderStrong transition-colors"
                >
                  {/* Header đơn hàng */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-heritage-border">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-sm text-heritage-inkDark tabular-nums">
                          {order.orderCode}
                        </span>
                        <span className="text-xs text-heritage-subtext tabular-nums">
                          ({new Date(order.createdAt).toLocaleDateString('vi-VN')})
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-heritage-subtext mt-0.5">
                        <span>
                          {t('orderHistory.recipientLabel')}{' '}
                          <span className="font-semibold text-heritage-indigo">
                            {order.customerName}
                          </span>
                        </span>
                        <span className="border-l border-heritage-border pl-2">
                          {order.shippingAddress}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {getShippingBadge(order.shippingStatus)}
                      {getEscrowBadge(order.escrowStatus, order.isDisputed)}
                    </div>
                  </div>

                  {/* Danh sách mặt hàng */}
                  <div className="space-y-2">
                    {order.items?.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 text-xs py-1"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          {item.productImageUrl ? (
                            <img
                              src={item.productImageUrl}
                              alt={item.productName}
                              className="w-10 h-10 object-cover rounded-lg border border-heritage-border shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-heritage-surface rounded-lg flex items-center justify-center text-heritage-subtext shrink-0 border border-heritage-border">
                              <Package className="w-5 h-5" aria-hidden="true" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-heritage-indigo truncate">
                              {item.productName}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-heritage-subtext">
                              {item.skuCode && (
                                <span className="font-mono">
                                  {t('orderHistory.skuPrefix', { sku: item.skuCode })}
                                </span>
                              )}
                              {item.artisanName && (
                                <span className="border-l border-heritage-border pl-2">
                                  {t('orderHistory.artisanPrefix', { name: item.artisanName })}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0 tabular-nums">
                          <span className="text-heritage-subtext">x{item.quantity}</span>
                          <span className="ml-3 font-semibold text-heritage-red">
                            {(item.subtotal || item.unitPrice * item.quantity).toLocaleString(
                              'vi-VN'
                            )}{' '}
                            ₫
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Footer & Actions */}
                  <div className="pt-2 border-t border-heritage-border flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs">
                      <span className="text-heritage-subtext">{t('orderHistory.totalLabel')} </span>
                      <span className="font-bold text-sm text-heritage-red tabular-nums">
                        {(order.finalAmount || order.totalAmount).toLocaleString('vi-VN')} ₫
                      </span>
                      <span className="text-heritage-subtext ml-2">({order.paymentMethod})</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {order.paymentMethod === 'VIETQR' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (onViewQr) {
                              onViewQr(order);
                            } else {
                              setQrModalOrder(order);
                            }
                          }}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-heritage-surface text-heritage-indigo hover:bg-heritage-border/60 transition-colors flex items-center gap-1.5 cursor-pointer"
                        >
                          <QrCode className="w-3.5 h-3.5 text-heritage-red" aria-hidden="true" />
                          <span>{t('orderHistory.viewVietQr')}</span>
                        </button>
                      )}

                      {order.shippingStatus === 'PREPARING' && (
                        <button
                          type="button"
                          onClick={() => handleOpenCancel(order)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-heritage-danger/40 text-heritage-danger hover:bg-heritage-dangerTint transition-colors cursor-pointer"
                        >
                          {t('orderHistory.cancelOrderBtn')}
                        </button>
                      )}

                      {order.escrowStatus === 'HOLDING' && !order.isDisputed && (
                        <button
                          type="button"
                          onClick={() => handleOpenDispute(order)}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-heritage-bronze text-heritage-paper hover:bg-heritage-goldHover transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t('orderHistory.disputeEscrowBtn')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </HeritageModal>

      {/* Modal Khiếu Nại Escrow */}
      <HeritageModal
        isOpen={isDisputeOpen}
        onClose={() => setIsDisputeOpen(false)}
        title={t('orderHistory.disputeModalTitle', { code: selectedOrder?.orderCode || '' })}
        isDirty={Boolean(disputeReason.trim() || evidenceUrl.trim())}
        maxWidth="md"
        showFooter
        onSave={() => void handleSubmitDispute()}
        saveLabel={t('common.button.save')}
        cancelLabel={t('common.button.cancel')}
        saveLoading={isSubmittingDispute}
      >
        <div className="space-y-4 text-xs font-sans">
          {disputeError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-dangerTint border border-heritage-dangerBorder text-xs font-semibold text-heritage-danger"
            >
              {disputeError}
            </div>
          )}
          <div className="p-3 bg-heritage-bronze/10 border border-heritage-bronze/35 rounded-xl text-heritage-inkDark space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
              <span>{t('orderHistory.disputePolicyTitle')}</span>
            </p>
            <p className="text-xs leading-relaxed text-heritage-ink">
              {t('orderHistory.disputePolicyDesc')}
            </p>
          </div>

          <div>
            <label
              htmlFor={disputeReasonId}
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('orderHistory.disputeReasonLabel')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">*</span>
            </label>
            <textarea
              id={disputeReasonId}
              value={disputeReason}
              onChange={(e) => setDisputeReason(e.target.value)}
              placeholder={t('orderHistory.disputeReasonPlaceholder')}
              className="w-full px-3 py-2 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo h-24"
            />
          </div>

          <div>
            <label
              htmlFor={evidenceUrlId}
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('orderHistory.disputeEvidenceLabel')}
            </label>
            <input
              id={evidenceUrlId}
              type="text"
              value={evidenceUrl}
              onChange={(e) => setEvidenceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo"
            />
          </div>
        </div>
      </HeritageModal>

      {/* Modal Hủy Đơn Hàng */}
      <HeritageModal
        isOpen={isCancelOpen}
        onClose={() => setIsCancelOpen(false)}
        title={t('orderHistory.cancelModalTitle', { code: selectedOrder?.orderCode || '' })}
        isDirty={Boolean(cancelReason.trim())}
        maxWidth="md"
        showFooter
        onSave={() => void handleSubmitCancel()}
        saveLabel={t('common.button.save')}
        cancelLabel={t('common.button.cancel')}
        saveLoading={isSubmittingCancel}
      >
        <div className="space-y-4 text-xs font-sans">
          {cancelError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-dangerTint border border-heritage-dangerBorder text-xs font-semibold text-heritage-danger"
            >
              {cancelError}
            </div>
          )}
          <div className="p-3 bg-heritage-surface border border-heritage-border rounded-xl text-heritage-inkDark">
            {t('orderHistory.cancelWarning')}
          </div>

          <div>
            <label
              htmlFor={cancelReasonId}
              className="block text-[13px] font-bold text-heritage-inkDark mb-1"
            >
              {t('orderHistory.cancelReasonLabel')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">*</span>
            </label>
            <input
              id={cancelReasonId}
              type="text"
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder={t('orderHistory.cancelReasonPlaceholder')}
              className="w-full px-3 py-2 text-sm text-heritage-indigo bg-heritage-surfaceElevated border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo"
            />
          </div>
        </div>
      </HeritageModal>

      {/* Modal Xem Lại Mã VietQR */}
      <HeritageModal
        isOpen={!!qrModalOrder}
        onClose={() => setQrModalOrder(null)}
        title={t('orderHistory.qrModalTitle', { code: qrModalOrder?.orderCode || '' })}
        maxWidth="md"
      >
        {qrModalOrder && (
          <div className="space-y-4 text-center font-sans text-xs">
            <div className="p-4 bg-heritage-surface rounded-xl border border-heritage-border space-y-3">
              <span className="text-xs font-bold text-heritage-indigo block">
                {t('orderHistory.qrScanPrompt')}
              </span>
              <img
                src={
                  qrModalOrder.vietQrImageUrl ||
                  `https://api.vietqr.io/image/970436-1028741920-compact2.jpg?amount=${qrModalOrder.finalAmount || qrModalOrder.totalAmount}&addInfo=${qrModalOrder.orderCode}&accountName=QUY%20DI%20SAN%20LANG%20NGHE`
                }
                alt={t('orderHistory.qrAlt')}
                className="w-48 h-48 mx-auto rounded-lg border border-heritage-border bg-heritage-surfaceElevated p-2"
              />
              <div className="text-left space-y-1.5 pt-2 border-t border-heritage-border text-xs">
                <div className="flex justify-between">
                  <span className="text-heritage-subtext">{t('orderHistory.qrOrderCode')}</span>
                  <span className="font-mono font-bold text-heritage-red tabular-nums">
                    {qrModalOrder.orderCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-heritage-subtext">{t('orderHistory.qrAmount')}</span>
                  <span className="font-bold text-heritage-indigo tabular-nums">
                    {(qrModalOrder.finalAmount || qrModalOrder.totalAmount).toLocaleString('vi-VN')}{' '}
                    ₫
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-heritage-subtext">{t('orderHistory.qrBank')}</span>
                  <span className="font-semibold text-heritage-inkDark">
                    {t('orderHistory.qrBankValue')}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-heritage-subtext">{t('orderHistory.qrOwner')}</span>
                  <span className="font-semibold text-heritage-inkDark">
                    {t('orderHistory.qrOwnerValue')}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setQrModalOrder(null)}
                className="px-5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated hover:bg-heritage-surface text-heritage-inkDark text-base font-semibold transition-colors cursor-pointer"
              >
                {t('common.button.cancel')}
              </button>
            </div>
          </div>
        )}
      </HeritageModal>
    </>
  );
};
