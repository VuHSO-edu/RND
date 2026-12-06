import React, { useEffect, useId, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  X,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ShieldCheck,
  ArrowRight,
  History,
} from 'lucide-react';
import { useCartStore } from '../../stores/useCartStore';
import { Button } from '../ui/Button';
import { HERITAGE_IMAGE_PATH } from '../../constants/imageRegistry';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onCheckout: () => void;
  onOpenOrderHistory: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onCheckout,
  onOpenOrderHistory,
}) => {
  const { t } = useTranslation('commerce');
  const titleId = useId();
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  const { items, updateQuantity, removeFromCart, clearCart } = useCartStore();

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        ).filter((el) => el.offsetParent !== null || el === document.activeElement);

        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (!drawerRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
          return;
        }

        if (e.shiftKey) {
          if (active === first || active === drawerRef.current) {
            e.preventDefault();
            last.focus();
          }
        } else if (active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown, true);
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
        previousFocusRef.current = null;
      }
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const totalCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const isFreeShipping = subtotal >= 2000000;
  const shippingFee = subtotal > 0 ? (isFreeShipping ? 0 : 30000) : 0;
  const finalTotal = subtotal + shippingFee;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

  return (
    <div
      className="fixed inset-0 z-[9999] overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-heritage-backdrop transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-8 sm:pl-10">
        <div
          ref={drawerRef}
          tabIndex={-1}
          className="w-screen max-w-md bg-heritage-surfaceElevated shadow-heritage-modal border-l border-heritage-border flex flex-col focus:outline-none"
        >
          {/* Header */}
          <div className="p-5 border-b border-heritage-border bg-heritage-surface flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-heritage-red text-heritage-paper flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h3
                  id={titleId}
                  className="font-heading font-bold text-base text-heritage-indigo tabular-nums truncate"
                >
                  {t('cart.title', { count: totalCount })}
                </h3>
                <span className="text-xs text-heritage-celadon flex items-center gap-1 font-sans font-medium">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t('cart.escrowBadge')}</span>
                </span>
              </div>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={t('cart.closeAria')}
              title={t('cart.closeAria')}
              className="p-2 text-heritage-subtext hover:text-heritage-indigo hover:bg-heritage-paperWarm rounded-lg transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {/* Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-heritage-paperWarm">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 rounded-full bg-heritage-surface border border-heritage-border flex items-center justify-center mx-auto text-heritage-bronze">
                  <ShoppingBag className="w-8 h-8" aria-hidden="true" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-heritage-indigo text-base">{t('cart.emptyTitle')}</p>
                  <p className="text-xs text-heritage-subtext max-w-xs mx-auto leading-relaxed">
                    {t('cart.emptyDesc')}
                  </p>
                </div>
                <div className="pt-2 flex justify-center">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={onOpenOrderHistory}
                    className="gap-1.5 text-xs rounded-lg"
                  >
                    <History className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
                    <span>{t('cart.orderHistoryBtn')}</span>
                  </Button>
                </div>
              </div>
            ) : (
              items.map((item) => (
                <div
                  key={item.product.id}
                  className="p-3.5 bg-heritage-surfaceElevated border border-heritage-border rounded-xl hover:border-heritage-borderStrong transition-colors flex gap-3.5"
                >
                  <img
                    src={item.product.imageUrl || HERITAGE_IMAGE_PATH.CATEGORY_FALLBACK}
                    alt={item.product.name}
                    onError={(e) => {
                      e.currentTarget.src = HERITAGE_IMAGE_PATH.CATEGORY_FALLBACK;
                    }}
                    className="w-20 h-20 rounded-lg object-cover border border-heritage-border shrink-0 bg-heritage-surface"
                  />

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-bold text-heritage-indigo line-clamp-2">
                          {item.product.name}
                        </h4>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id)}
                          aria-label={t('cart.removeItemAria', { name: item.product.name })}
                          title={t('cart.removeItemAria', { name: item.product.name })}
                          className="text-heritage-subtext hover:text-heritage-danger transition-colors p-1 rounded cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="text-xs font-bold text-heritage-red mt-1 tabular-nums">
                        {formatCurrency(item.product.price)}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <span className="text-[11px] text-heritage-subtext font-mono">
                        {item.product.skuCode || 'SKU-HERITAGE'}
                      </span>

                      <div className="flex items-center border border-heritage-border rounded-lg bg-heritage-paperWarm">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          aria-label={t('cart.decreaseQtyAria', { name: item.product.name })}
                          title={t('cart.decreaseQtyAria', { name: item.product.name })}
                          className="p-1.5 hover:bg-heritage-surface rounded-l-lg transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3 text-heritage-indigo" aria-hidden="true" />
                        </button>
                        <span className="px-2.5 text-xs font-bold font-mono text-heritage-indigo tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          aria-label={t('cart.increaseQtyAria', { name: item.product.name })}
                          title={t('cart.increaseQtyAria', { name: item.product.name })}
                          className="p-1.5 hover:bg-heritage-surface rounded-r-lg transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3 text-heritage-indigo" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Summary & Checkout */}
          {items.length > 0 && (
            <div className="p-5 border-t border-heritage-border bg-heritage-surfaceElevated space-y-4">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-heritage-subtext">
                  <span>{t('cart.subtotalLabel', { count: items.length })}</span>
                  <span className="font-bold text-heritage-indigo tabular-nums">
                    {formatCurrency(subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-heritage-subtext">
                  <span className="flex items-center gap-1.5">
                    <span>{t('cart.shippingLabel')}</span>
                    {isFreeShipping && (
                      <span className="text-xs bg-heritage-success/10 text-heritage-success font-semibold px-1.5 py-0.5 rounded">
                        {t('cart.freeShipping')}
                      </span>
                    )}
                  </span>
                  <span className="font-bold text-heritage-indigo tabular-nums">
                    {isFreeShipping ? '0 ₫' : formatCurrency(shippingFee)}
                  </span>
                </div>

                <div className="pt-2 border-t border-heritage-border flex justify-between items-baseline">
                  <span className="font-bold text-sm text-heritage-indigo">
                    {t('cart.totalLabel')}
                  </span>
                  <span className="text-lg font-bold font-sans text-heritage-red tabular-nums">
                    {formatCurrency(finalTotal)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onCheckout();
                  }}
                  className="w-full min-h-[48px] py-3 rounded-lg bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>{t('cart.checkoutBtn')}</span>
                  <ArrowRight className="w-4 h-4 text-heritage-goldLight" aria-hidden="true" />
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={onOpenOrderHistory}
                    className="text-heritage-indigo hover:text-heritage-red font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <History className="w-3.5 h-3.5 text-heritage-bronze" aria-hidden="true" />
                    <span>{t('cart.orderHistoryBtn')}</span>
                  </button>

                  <button
                    type="button"
                    onClick={clearCart}
                    className="text-heritage-subtext hover:text-heritage-danger font-medium transition-colors cursor-pointer"
                  >
                    {t('cart.clearCartBtn')}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
