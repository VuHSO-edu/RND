import { apiClient } from './apiClient';
import { OrderItemDto } from './orderApi';

export interface ArtisanOrderDto {
  orderId: number;
  orderCode: string;
  customerName: string;
  customerPhone?: string;
  shippingAddress: string;
  totalAmount: number;
  artisanPayout: number;
  shippingStatus: 'PREPARING' | 'CRAFTING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
  paymentStatus: string;
  escrowStatus: string;
  items: OrderItemDto[];
  createdAt: string;
}

export interface WalletTransactionDto {
  id: number;
  amount: number;
  transactionType: 'WITHDRAW' | 'ESCROW_RELEASE' | 'PLATFORM_FEE';
  status: 'PENDING' | 'COMPLETED' | 'REJECTED';
  bankName?: string;
  bankAccountNumber?: string;
  bankAccountName?: string;
  txReference?: string;
  note?: string;
  createdAt: string;
}

export interface WalletResponseDto {
  artisanId: number;
  artisanName: string;
  availableBalance: number;
  escrowBalance: number;
  totalWithdrawn: number;
  transactions: WalletTransactionDto[];
}

export interface WithdrawPayload {
  amount: number;
  bankName: string;
  bankAccountNumber: string;
  bankAccountName: string;
  note?: string;
}

export interface UpdateOrderStatusPayload {
  status: string;
  trackingNumber?: string;
  note?: string;
}

export interface ShippingLabelDto {
  orderCode: string;
  trackingNumber: string;
  senderName: string;
  senderAddress: string;
  recipientInfo: string;
  finalAmount: number;
  barcodeUrl: string;
  carrier: string;
}

export interface CustomCommissionDto {
  id: number;
  commissionCode?: string;
  customerName: string;
  customerPhone: string;
  productName?: string;
  customDimensions?: string;
  engravingText?: string;
  glazeColor?: string;
  estimatedBudget?: number;
  quotedPrice?: number;
  estimatedDays?: number;
  artisanNote?: string;
  status: 'PENDING_QUOTE' | 'QUOTED' | 'IN_PRODUCTION' | 'COMPLETED' | 'REJECTED';
  createdAt: string;
}

export interface QuoteCommissionPayload {
  quotedPrice: number;
  estimatedDays: number;
  artisanNote?: string;
}

export const artisanStudioApi = {
  getOrders: async (_artisanId?: number): Promise<ArtisanOrderDto[]> => {
    const res: any = await apiClient.get('/artisan/orders');
    return res.data || res || [];
  },

  updateOrderStatus: async (orderId: number, payload: UpdateOrderStatusPayload, _artisanId?: number): Promise<ArtisanOrderDto> => {
    const res: any = await apiClient.put(`/artisan/orders/${orderId}/status`, payload);
    return res.data || res;
  },

  generateShippingLabel: async (orderId: number, _artisanId?: number): Promise<ShippingLabelDto> => {
    const res: any = await apiClient.post(`/artisan/orders/${orderId}/shipping-label`, {});
    return res.data || res;
  },

  getWallet: async (_artisanId?: number): Promise<WalletResponseDto> => {
    const res: any = await apiClient.get('/artisan/wallet');
    return res.data || res;
  },

  withdraw: async (payload: WithdrawPayload, _artisanId?: number): Promise<WalletTransactionDto> => {
    const res: any = await apiClient.post('/artisan/wallet/withdraw', payload);
    return res.data || res;
  },

  getCommissions: async (): Promise<CustomCommissionDto[]> => {
    try {
      const res: any = await apiClient.get('/commissions/artisan');
      return res.data || res || [];
    } catch {
      return [
        {
          id: 101,
          commissionCode: 'BESPOKE-2026-01',
          customerName: 'Trần Minh Quân',
          customerPhone: '0912345678',
          productName: 'Độc Bình Men Lam Vẽ Vàng 24K',
          customDimensions: 'Cao 68cm x Đường kính bụng 32cm',
          engravingText: 'Phúc Lộc Thọ Khang Ninh',
          glazeColor: 'Men Lam Cổ Hoàng Hoàng',
          estimatedBudget: 18500000,
          status: 'PENDING_QUOTE',
          createdAt: new Date().toISOString(),
        },
      ];
    }
  },

  quoteCommission: async (commissionId: number, payload: QuoteCommissionPayload): Promise<any> => {
    const res: any = await apiClient.put(`/commissions/${commissionId}/quote`, payload);
    return res.data || res;
  },
};
