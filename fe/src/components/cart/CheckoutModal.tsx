import React, { useState, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, QrCode, Truck, Copy, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useCartStore } from '../../stores/useCartStore';
import { orderApi, CreateOrderPayload, OrderDto } from '../../services/orderApi';
import { HeritageModal } from '../ui/HeritageModal';
import { Input } from '../ui/Input';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (order: OrderDto) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { t } = useTranslation('commerce');
  const provinceId = useId();
  const { items, clearCart } = useCartStore();

  const [form, setForm] = useState({
    recipientName: '',
    recipientPhone: '',
    province: t('checkout.provinces.hanoi'),
    addressDetail: '',
    customerNote: '',
    paymentMethod: 'VIETQR' as 'VIETQR' | 'COD',
  });

  const [isDirty, setIsDirty] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderDto | null>(null);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const isFreeShipping = subtotal >= 2000000;
  const shippingFee = subtotal > 0 ? (isFreeShipping ? 0 : 30000) : 0;
  const finalTotal = subtotal + shippingFee;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(t('checkout.copiedToast', { label })))
      .catch(() => toast.error(t('detail.copyError')));
  };

  const handleSubmitOrder = async () => {
    setFormError(null);

    if (!form.recipientName.trim()) {
      const msg = t('validation.required', { field: t('checkout.recipientNameLabel') });
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (!form.recipientPhone.trim() || form.recipientPhone.trim().length < 9) {
      const msg = t('checkout.validation.phoneInvalid');
      setFormError(msg);
      toast.error(msg);
      return;
    }
    if (!form.addressDetail.trim()) {
      const msg = t('validation.required', { field: t('checkout.addressDetailLabel') });
      setFormError(msg);
      toast.error(msg);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: CreateOrderPayload = {
        recipientName: form.recipientName.trim(),
        recipientPhone: form.recipientPhone.trim(),
        shippingAddress: `${form.addressDetail.trim()}, ${form.province}`,
        customerNote: form.customerNote.trim() || undefined,
        paymentMethod: form.paymentMethod,
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
        })),
      };

      const order = await orderApi.createOrder(payload);
      setCreatedOrder(order);
      setIsDirty(false);
      clearCart();
      toast.success(t('checkout.orderCreatedSuccess'));
      onSuccess(order);
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.message ? err.message : t('checkout.orderCreatedError');
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void handleSubmitOrder();
  };

  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={createdOrder ? t('checkout.titleSuccess') : t('checkout.titleForm')}
      subtitle={createdOrder ? t('checkout.subtitleSuccess') : t('checkout.subtitleForm')}
      isDirty={isDirty && !createdOrder}
      maxWidth="2xl"
      showFooter={!createdOrder}
      onSave={() => void handleSubmitOrder()}
      saveLabel={t('common.button.save')}
      cancelLabel={t('common.button.cancel')}
      saveLoading={isSubmitting}
    >
      {createdOrder ? (
        /* Màn Hình Xác Nhận Sau Khi Đặt Hàng */
        <div className="space-y-6 text-center">
          <div className="w-16 h-16 rounded-full bg-heritage-success/10 border border-heritage-success/30 text-heritage-success flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <h4 className="font-heading font-bold text-lg text-heritage-indigo">
              {t('checkout.successHeading')}
            </h4>
            <p className="text-xs text-heritage-subtext">
              {t('checkout.orderCodeLabel')}{' '}
              <strong className="font-mono text-heritage-red text-sm tabular-nums">
                {createdOrder.orderCode}
              </strong>
            </p>
          </div>

          {/* VietQR Chuyển Khoản nếu chọn QR */}
          {createdOrder.paymentMethod === 'VIETQR' && (
            <div className="p-5 bg-heritage-surface border border-heritage-border rounded-xl space-y-4 max-w-md mx-auto text-left">
              <div className="flex items-center justify-between border-b border-heritage-border pb-3">
                <span className="text-xs font-bold text-heritage-indigo">
                  {t('checkout.vietQrHeading')}
                </span>
                <span className="text-xs font-sans text-heritage-subtext">
                  {t('checkout.vietQrAutoDetect')}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-4">
                {createdOrder.vietQrImageUrl && (
                  <img
                    src={createdOrder.vietQrImageUrl}
                    alt={t('checkout.vietQrAlt')}
                    className="w-40 h-40 rounded-lg border border-heritage-border shrink-0 bg-heritage-surfaceElevated p-1"
                  />
                )}

                <div className="space-y-2.5 text-xs w-full">
                  <div>
                    <span className="text-heritage-subtext block">{t('checkout.bankLabel')}</span>
                    <p className="font-bold text-heritage-indigo">
                      {createdOrder.bankName || 'MB Bank'}
                    </p>
                  </div>

                  <div>
                    <span className="text-heritage-subtext block">
                      {t('checkout.accountLabel')}
                    </span>
                    <div className="flex items-center justify-between font-mono font-bold text-heritage-red tabular-nums">
                      <span>{createdOrder.bankAccountNumber || '0988123456'}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            createdOrder.bankAccountNumber || '0988123456',
                            t('checkout.copyAccount')
                          )
                        }
                        aria-label={t('checkout.copyBtnAria', {
                          label: t('checkout.copyAccount'),
                        })}
                        className="text-heritage-subtext hover:text-heritage-indigo p-1 rounded cursor-pointer transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-heritage-subtext block">{t('checkout.amountLabel')}</span>
                    <div className="font-bold text-sm text-heritage-indigo tabular-nums">
                      {formatCurrency(createdOrder.finalAmount)}
                    </div>
                  </div>

                  <div>
                    <span className="text-heritage-subtext block">
                      {t('checkout.contentLabel')}
                    </span>
                    <div className="flex items-center justify-between font-mono font-bold text-heritage-indigo bg-heritage-surfaceElevated px-2.5 py-1.5 rounded border border-heritage-border">
                      <span>{createdOrder.transferContent || createdOrder.orderCode}</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            createdOrder.transferContent || createdOrder.orderCode,
                            t('checkout.copyContent')
                          )
                        }
                        aria-label={t('checkout.copyBtnAria', {
                          label: t('checkout.copyContent'),
                        })}
                        className="text-heritage-subtext hover:text-heritage-indigo p-1 rounded cursor-pointer transition-colors"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Huy Hiệu Bảo Hộ Escrow 7 Ngày */}
          <div className="p-4 bg-heritage-success/10 border border-heritage-success/30 rounded-xl text-left flex items-start gap-3">
            <ShieldCheck
              className="w-5 h-5 text-heritage-success shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs text-heritage-inkDark space-y-1">
              <p className="font-bold">{t('checkout.escrowBadgeTitle')}</p>
              <p className="text-heritage-ink leading-relaxed">{t('checkout.escrowBadgeDesc')}</p>
            </div>
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-base transition-colors cursor-pointer"
            >
              {t('checkout.doneBtn')}
            </button>
          </div>
        </div>
      ) : (
        /* Form Nhập Thông Tin Đặt Hàng */
        <form onSubmit={handleFormSubmit} className="space-y-5">
          {formError && (
            <div
              role="alert"
              className="p-3 rounded-lg bg-heritage-dangerTint border border-heritage-dangerBorder text-xs font-semibold text-heritage-danger"
            >
              {formError}
            </div>
          )}

          {/* Tóm tắt giỏ hàng */}
          <div className="p-4 bg-heritage-surface border border-heritage-border rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-heritage-indigo">
              <span>{t('checkout.itemsSummary', { count: items.length })}</span>
              <span className="tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-heritage-subtext">
              <span>{t('checkout.shippingSummary')}</span>
              <span className="tabular-nums">
                {isFreeShipping ? t('checkout.freeShippingThreshold') : formatCurrency(shippingFee)}
              </span>
            </div>
            <div className="pt-2 border-t border-heritage-border flex items-center justify-between text-sm font-bold text-heritage-red">
              <span>{t('checkout.totalSummary')}</span>
              <span className="tabular-nums">{formatCurrency(finalTotal)}</span>
            </div>
          </div>

          {/* Thông tin người nhận */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-heritage-indigo">
              {t('checkout.sectionRecipient')}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label={t('checkout.recipientNameLabel')}
                required
                autoFocus
                placeholder={t('checkout.recipientNamePlaceholder')}
                value={form.recipientName}
                onChange={(e) => {
                  setForm({ ...form, recipientName: e.target.value });
                  setIsDirty(true);
                }}
              />

              <Input
                label={t('checkout.recipientPhoneLabel')}
                required
                type="tel"
                placeholder={t('checkout.recipientPhonePlaceholder')}
                value={form.recipientPhone}
                onChange={(e) => {
                  setForm({ ...form, recipientPhone: e.target.value });
                  setIsDirty(true);
                }}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5 w-full text-left">
                <label
                  htmlFor={provinceId}
                  className="text-[13px] font-sans font-bold text-heritage-inkDark flex items-center gap-1"
                >
                  <span>{t('checkout.provinceLabel')}</span>
                  <span className="text-heritage-danger font-bold" aria-hidden="true">
                    *
                  </span>
                </label>
                <select
                  id={provinceId}
                  value={form.province}
                  onChange={(e) => {
                    setForm({ ...form, province: e.target.value });
                    setIsDirty(true);
                  }}
                  className="w-full px-4 py-2.5 text-sm font-semibold font-sans rounded-lg border border-heritage-border bg-heritage-surfaceElevated hover:bg-heritage-paper text-heritage-indigo focus:border-heritage-indigo focus:outline-none transition-colors cursor-pointer"
                >
                  <option value={t('checkout.provinces.hanoi')}>
                    {t('checkout.provinces.hanoi')}
                  </option>
                  <option value={t('checkout.provinces.hcm')}>{t('checkout.provinces.hcm')}</option>
                  <option value={t('checkout.provinces.danang')}>
                    {t('checkout.provinces.danang')}
                  </option>
                  <option value={t('checkout.provinces.bacninh')}>
                    {t('checkout.provinces.bacninh')}
                  </option>
                  <option value={t('checkout.provinces.ninhthuan')}>
                    {t('checkout.provinces.ninhthuan')}
                  </option>
                  <option value={t('checkout.provinces.hue')}>{t('checkout.provinces.hue')}</option>
                  <option value={t('checkout.provinces.other')}>
                    {t('checkout.provinces.other')}
                  </option>
                </select>
              </div>

              <Input
                label={t('checkout.addressDetailLabel')}
                required
                placeholder={t('checkout.addressDetailPlaceholder')}
                value={form.addressDetail}
                onChange={(e) => {
                  setForm({ ...form, addressDetail: e.target.value });
                  setIsDirty(true);
                }}
              />
            </div>

            <Input
              label={t('checkout.noteLabel')}
              placeholder={t('checkout.notePlaceholder')}
              value={form.customerNote}
              onChange={(e) => {
                setForm({ ...form, customerNote: e.target.value });
                setIsDirty(true);
              }}
            />
          </div>

          {/* Phương thức thanh toán */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-sm text-heritage-indigo">
              {t('checkout.sectionPayment')}
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={form.paymentMethod === 'VIETQR'}
                onClick={() => {
                  setForm({ ...form, paymentMethod: 'VIETQR' });
                  setIsDirty(true);
                }}
                className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors flex items-start gap-3 ${
                  form.paymentMethod === 'VIETQR'
                    ? 'border-heritage-red bg-heritage-red/5'
                    : 'border-heritage-border hover:border-heritage-borderStrong bg-heritage-surfaceElevated'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    form.paymentMethod === 'VIETQR'
                      ? 'bg-heritage-red text-heritage-paper'
                      : 'bg-heritage-surface text-heritage-indigo'
                  }`}
                >
                  <QrCode className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-bold text-heritage-indigo block">
                    {t('checkout.vietQrTitle')}
                  </span>
                  <span className="text-xs text-heritage-subtext">{t('checkout.vietQrDesc')}</span>
                </div>
              </button>

              <button
                type="button"
                aria-pressed={form.paymentMethod === 'COD'}
                onClick={() => {
                  setForm({ ...form, paymentMethod: 'COD' });
                  setIsDirty(true);
                }}
                className={`p-3.5 rounded-xl border-2 text-left cursor-pointer transition-colors flex items-start gap-3 ${
                  form.paymentMethod === 'COD'
                    ? 'border-heritage-red bg-heritage-red/5'
                    : 'border-heritage-border hover:border-heritage-borderStrong bg-heritage-surfaceElevated'
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    form.paymentMethod === 'COD'
                      ? 'bg-heritage-red text-heritage-paper'
                      : 'bg-heritage-surface text-heritage-indigo'
                  }`}
                >
                  <Truck className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-xs font-bold text-heritage-indigo block">
                    {t('checkout.codTitle')}
                  </span>
                  <span className="text-xs text-heritage-subtext">{t('checkout.codDesc')}</span>
                </div>
              </button>
            </div>
          </div>

          {/* Thông tin ký quỹ */}
          <div className="p-3 bg-heritage-bronze/10 border border-heritage-bronze/35 rounded-xl flex items-center gap-2.5 text-xs text-heritage-inkDark">
            <ShieldCheck className="w-4 h-4 text-heritage-bronze shrink-0" aria-hidden="true" />
            <span>{t('checkout.escrowNotice')}</span>
          </div>
        </form>
      )}
    </HeritageModal>
  );
};
