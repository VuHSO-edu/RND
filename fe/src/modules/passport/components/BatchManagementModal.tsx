import React, { useState, useEffect } from 'react';
import { 
  PackageCheck, 
  Layers, 
  CheckCircle, 
  XCircle, 
  ExternalLink, 
  Plus, 
  ShieldCheck,
  X
} from 'lucide-react';
import { Modal } from 'antd';
import { apiClient } from '../../../services/apiClient';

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

interface BatchManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  villageId?: number;
  products?: Array<{ id: number; name: string; skuCode: string }>;
}

export const BatchManagementModal: React.FC<BatchManagementModalProps> = ({
  isOpen,
  onClose,
  villageId = 1,
  products = []
}) => {
  const [batches, setBatches] = useState<ProductBatch[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<ProductBatch | null>(null);
  const [passports, setPassports] = useState<any[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  // Form tạo Lô mới
  const [productId, setProductId] = useState<number | ''>('');
  const [quantity, setQuantity] = useState<number>(50);
  const [batchNotes, setBatchNotes] = useState('');
  const [craftingVideoUrl, setCraftingVideoUrl] = useState('');
  const [artisanStoryQuote, setArtisanStoryQuote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Rejection modal
  const [rejectingBatchId, setRejectingBatchId] = useState<number | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadBatches = async () => {
    try {
      const res: any = await apiClient.get(`/villages/batches?villageId=${villageId}`);
      if (res?.data) {
        setBatches(res.data);
      }
    } catch (err) {
      console.log('Chưa tải được danh sách lô:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadBatches();
      if (products.length > 0 && !productId) {
        setProductId(products[0].id);
      }
    }
  }, [isOpen, villageId]);

  const loadPassports = async (batch: ProductBatch) => {
    setSelectedBatch(batch);
    try {
      const res: any = await apiClient.get(`/villages/batches/${batch.id}/passports`);
      if (res?.data) {
        setPassports(res.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) {
      Modal.warning({
        title: 'BHTT',
        content: 'Vui lòng chọn một tác phẩm SKU để khởi tạo lô.',
      });
      return;
    }
    setIsSubmitting(true);
    try {
      await apiClient.post('/villages/passports/batch-generate', {
        productId: Number(productId),
        quantity: Number(quantity),
        batchNotes: batchNotes.trim() || undefined,
        craftingVideoUrl: craftingVideoUrl.trim() || undefined,
        artisanStoryQuote: artisanStoryQuote.trim() || undefined
      });
      Modal.success({
        title: 'BHTT',
        content: 'Tạo Lô sản phẩm và sinh danh sách Hộ chiếu thành công!',
      });
      setIsCreating(false);
      setBatchNotes('');
      setCraftingVideoUrl('');
      setArtisanStoryQuote('');
      loadBatches();
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi khi tạo lô sản phẩm.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewBatch = async (batchId: number, approved: boolean, reason?: string) => {
    try {
      await apiClient.put(`/villages/batches/${batchId}/review`, {
        approved,
        rejectionReason: reason?.trim()
      });
      Modal.success({
        title: 'BHTT',
        content: approved 
          ? 'Duyệt Lô xuất xưởng thành công! Hệ thống đang băm cây Merkle và ghi nhận giao dịch On-chain bất đồng bộ.'
          : 'Đã từ chối duyệt Lô sản phẩm.',
      });
      setRejectingBatchId(null);
      setRejectionReason('');
      loadBatches();
      if (selectedBatch?.id === batchId) {
        const updatedRes: any = await apiClient.get(`/villages/batches/${batchId}/passports`);
        if (updatedRes?.data) setPassports(updatedRes.data);
      }
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi khi cập nhật trạng thái Lô.',
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4">
      <div 
        className="w-full max-w-4xl bg-white rounded-[8px] shadow-xl flex flex-col overflow-hidden max-h-[90vh] border border-[#E5DCCB]"
        style={{ fontFamily: 'Be Vietnam Pro, sans-serif' }}
      >
        {/* Header 56px Chuẩn BHTT Neo-Heritage */}
        <div className="h-[56px] min-h-[56px] px-6 bg-[#1A365D] text-white flex items-center justify-between border-b border-[#E5DCCB] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-white/15 flex items-center justify-center text-amber-300">
              <PackageCheck className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-[13px] tracking-wider uppercase text-amber-300">BHTT</span>
              <span className="text-white/40">•</span>
              <span className="text-[13px] font-bold tracking-wide">QUẢN LÝ LÔ XUẤT XƯỞNG &amp; MÃ BĂM MERKLE ROOT</span>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all"
            title="Đóng (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nội dung chính */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-[#FBF9F5]">
          {/* Thanh tác vụ */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-4 rounded-[8px] border border-[#E5DCCB] shadow-sm">
            <div>
              <h3 className="font-bold text-sm text-[#1A365D] flex items-center gap-2">
                <span>Danh Sách Lô Xuất Xưởng Làng Nghề</span>
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-[#8B1E1E]">
                  {batches.length} Lô
                </span>
              </h3>
              <p className="text-xs text-stone-600 mt-0.5">Kiểm định lô hàng, sinh Merkle Root SHA-256 và neo bằng chứng số hóa lên Blockchain</p>
            </div>
            <button
              onClick={() => setIsCreating(!isCreating)}
              className={`flex items-center gap-2 px-5 py-2.5 font-bold text-xs rounded-[8px] shadow-sm transition-all ${
                isCreating 
                  ? 'bg-stone-100 text-stone-700 hover:bg-stone-200 border border-stone-300' 
                  : 'bg-[#8B1E1E] hover:bg-[#731818] text-white'
              }`}
            >
              <Plus className={`w-4 h-4 transition-transform ${isCreating ? 'rotate-45' : ''}`} />
              <span>{isCreating ? 'Đóng Biểu Mẫu' : 'Khai Báo Lô Mới'}</span>
            </button>
          </div>

          {/* Form Tạo Lô Mới */}
          {isCreating && (
            <form onSubmit={handleCreateBatch} className="bg-white p-6 rounded-[8px] border border-[#E5DCCB] border-t-4 border-t-[#8B1E1E] shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-stone-200">
                <h4 className="font-bold text-xs uppercase text-[#8B1E1E] tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#8B1E1E]" />
                  Khai Báo Lô Sản Phẩm &amp; Cấp Hàng Loạt Hộ Chiếu Di Sản
                </h4>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded bg-[#FBF9F5] text-[#1A365D] border border-[#E5DCCB]">
                  Chuẩn Merkle Tree SHA-256
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-bold text-black mb-1.5">
                    Chọn Mẫu Tác Phẩm SKU <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={productId}
                    onChange={(e) => setProductId(Number(e.target.value))}
                    className="w-full h-10 px-3 border border-stone-300 rounded-[8px] text-[13px] text-[#1677ff] font-semibold bg-white"
                    required
                  >
                    <option value="">-- Chọn tác phẩm SKU đã được duyệt --</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.skuCode})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-black mb-1.5 flex items-center justify-between">
                    <span>Số Lượng Xuất Xưởng <span className="text-red-500">*</span></span>
                    <span className="text-[11px] font-normal text-stone-500">Tối đa 1000 tem/lô</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000"
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                    className="w-full h-10 px-3 border border-stone-300 rounded-[8px] text-[13px] text-[#1677ff] font-semibold bg-white"
                    required
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {[10, 25, 50, 100, 250, 500].map(qty => (
                      <button
                        key={qty}
                        type="button"
                        onClick={() => setQuantity(qty)}
                        className={`text-[11px] px-2.5 py-1 rounded border font-medium transition-all ${
                          quantity === qty
                            ? 'bg-[#8B1E1E] text-white border-[#8B1E1E]'
                            : 'bg-stone-100 hover:bg-stone-200 text-stone-700 border-stone-200'
                        }`}
                      >
                        {qty} tem
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-bold text-black mb-1.5">
                  Ghi Chú Đợt Nung / Xuất Xưởng
                </label>
                <textarea
                  rows={2}
                  value={batchNotes}
                  onChange={(e) => setBatchNotes(e.target.value)}
                  placeholder="Ví dụ: Đợt nung củi truyền thống tháng 10/2026, đất sét non phù sa sông Hồng nung 1250°C..."
                  className="w-full p-3 border border-stone-300 rounded-[8px] text-[13px] text-[#1677ff] font-semibold bg-white"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-5 py-2 rounded-[8px] text-[13px] font-bold text-white bg-[#1677ff] hover:bg-blue-600 transition-all uppercase"
                >
                  THOÁT
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-[#1677ff] hover:bg-blue-600 text-white rounded-[8px] text-[13px] font-bold shadow-sm transition-all flex items-center gap-2 disabled:opacity-50 uppercase"
                >
                  <span>{isSubmitting ? 'ĐANG KHỞI TẠO...' : 'LƯU DỮ LIỆU'}</span>
                </button>
              </div>
            </form>
          )}

          {/* Danh Sách Các Lô Hàng */}
          <div className="space-y-3">
            {batches.length === 0 ? (
              <div className="p-8 bg-white rounded-[8px] border border-[#E5DCCB] text-center text-stone-500 text-xs">
                Chưa có Lô sản phẩm nào được khai báo cho làng nghề.
              </div>
            ) : (
              batches.map((b) => (
                <div key={b.id} className="bg-white p-5 rounded-[8px] border border-[#E5DCCB] shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-stone-100">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-[#1A365D] font-mono">{b.batchCode}</span>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded ${
                          b.approvalStatus === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                          b.approvalStatus === 'REJECTED' ? 'bg-red-100 text-red-800' :
                          'bg-amber-100 text-amber-800'
                        }`}>
                          {b.approvalStatus === 'APPROVED' ? 'ĐÃ DUYỆT XUẤT XƯỞNG' :
                           b.approvalStatus === 'REJECTED' ? 'ĐÃ TỪ CHỐI' : 'CHỜ DUYỆT'}
                        </span>
                        <span className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                          b.onchainStatus === 'CONFIRMED' ? 'bg-blue-100 text-[#1A365D]' : 'bg-stone-100 text-stone-600'
                        }`}>
                          {b.onchainStatus === 'CONFIRMED' ? 'ON-CHAIN: CONFIRMED' : `ON-CHAIN: ${b.onchainStatus}`}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 mt-1">
                        Sản phẩm: <strong>{b.product?.name || 'Tác phẩm truyền thống'}</strong> • Số lượng: <strong>{b.quantity} chiếc</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {b.approvalStatus === 'PENDING' && (
                        <>
                          <button
                            onClick={() => handleReviewBatch(b.id, true)}
                            className="px-3.5 py-2 bg-[#2C7A7B] hover:bg-[#236364] text-white font-bold text-xs rounded-[8px] transition-all shadow-sm flex items-center gap-1.5"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Duyệt Lô &amp; Ghi Blockchain</span>
                          </button>
                          <button
                            onClick={() => setRejectingBatchId(b.id)}
                            className="px-3.5 py-2 bg-red-50 hover:bg-red-100 text-[#C53030] border border-red-200 font-bold text-xs rounded-[8px] transition-all flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Từ Chối</span>
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => loadPassports(b)}
                        className="px-3.5 py-2 bg-[#FBF9F5] hover:bg-stone-100 text-[#1A365D] font-bold text-xs rounded-[8px] transition-all border border-[#E5DCCB] flex items-center gap-1.5"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Xem {b.quantity} Hộ Chiếu</span>
                      </button>
                    </div>
                  </div>

                  {b.merkleRootHash && (
                    <div className="bg-[#FBF9F5] p-3 rounded-[8px] border border-[#E5DCCB] text-xs space-y-1">
                      <div className="flex items-center justify-between text-stone-600">
                        <span>Merkle Root Hash (SHA-256):</span>
                        <span className="font-mono text-[11px] text-[#8B1E1E] font-bold truncate max-w-[320px]">{b.merkleRootHash}</span>
                      </div>
                      {b.blockchainTxHash && (
                        <div className="flex items-center justify-between text-stone-600">
                          <span>Polygon Tx Hash (Amoy):</span>
                          <span className="font-mono text-[11px] text-[#1677ff] font-bold truncate max-w-[320px]">{b.blockchainTxHash}</span>
                        </div>
                      )}
                    </div>
                  )}

                  {rejectingBatchId === b.id && (
                    <div className="p-3 bg-red-50 rounded-[8px] border border-red-200 space-y-2">
                      <label className="block text-xs font-bold text-red-800">Nhập lý do từ chối xuất xưởng lô:</label>
                      <input
                        type="text"
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        placeholder="Ví dụ: Sản phẩm chưa đạt độ đồng đều nước men, sai quy cách..."
                        className="w-full p-2 border border-red-300 rounded text-xs text-[#1677ff] bg-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button onClick={() => setRejectingBatchId(null)} className="px-3 py-1.5 text-xs rounded bg-[#1677ff] text-white font-bold">THOÁT</button>
                        <button
                          onClick={() => handleReviewBatch(b.id, false, rejectionReason)}
                          className="px-3 py-1.5 text-xs bg-[#1677ff] text-white rounded font-bold"
                        >
                          LƯU DỮ LIỆU
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {selectedBatch && (
            <div className="bg-white p-5 rounded-[8px] border border-[#E5DCCB] shadow-md space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-stone-200">
                <h4 className="font-bold text-xs uppercase text-[#1A365D] tracking-wider">
                  Danh Sách Hộ Chiếu Di Sản Thuộc Lô {selectedBatch.batchCode} ({passports.length} thẻ)
                </h4>
                <button onClick={() => setSelectedBatch(null)} className="text-xs text-stone-500 hover:text-black font-bold">Đóng danh sách</button>
              </div>

              <div className="max-h-60 overflow-y-auto space-y-2">
                {passports.map((p) => (
                  <div key={p.id} className="p-2.5 bg-[#FBF9F5] rounded border border-[#E5DCCB] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-[#1A365D] font-mono">{p.serialNumber || p.passportCode}</span>
                      <span className="text-[11px] text-stone-500 ml-2 font-mono">Mã băm: {p.verificationHash?.substring(0, 16)}...</span>
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        QR Sẵn Sàng
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <a
                        href={`/passport/${p.passportCode}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2.5 py-1 bg-[#1A365D] hover:bg-[#122644] text-white rounded text-[11px] font-bold flex items-center gap-1 shadow-sm"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Xem Thẻ</span>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-white border-t border-[#E5DCCB] flex justify-end gap-3 shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-[#1677ff] hover:bg-blue-600 text-white rounded-[8px] text-[13px] font-bold transition-all uppercase"
          >
            THOÁT
          </button>
        </div>
      </div>
    </div>
  );
};
