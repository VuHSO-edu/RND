import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { 
  Shield, CheckCircle2, XCircle, Landmark, MapPin, RefreshCw, 
  AlertTriangle, BarChart3, TrendingUp, Users, QrCode, FileText,
  DollarSign, Activity, Layers, Search, Filter, Check, Eye,
  ExternalLink, ChevronRight, ShieldAlert, Cpu
} from 'lucide-react';
import { villageAdminApi } from '../../../services/villageAdminApi';
import { apiClient } from '../../../services/apiClient';
import { Button } from '../../../components/ui/Button';

interface PendingVillage {
  id: number;
  name: string;
  slug: string;
  craftType?: string;
  region: string;
  province: string;
  district?: string;
  addressLine?: string;
  historicalSummary: string;
  latitude: number;
  longitude: number;
  verificationStatus: string;
  rejectionReason?: string;
  createdAt: string;
}

type AdminTab = 'OVERVIEW' | 'APPROVAL_QUEUE' | 'BLOCKCHAIN_MONITOR' | 'BI_ANALYTICS';

export const SuperAdminVillagesPage: React.FC = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<AdminTab>('OVERVIEW');
  const [villages, setVillages] = useState<PendingVillage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Review dialog state
  const [selectedVillage, setSelectedVillage] = useState<PendingVillage | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [action, setAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [rejectionReason, setRejectionReason] = useState('');

  const loadPendingVillages = async () => {
    setIsLoading(true);
    try {
      const res: any = await apiClient.get('/admin/villages/pending');
      setVillages(res.data || res || []);
    } catch (err) {
      console.error('Error fetching pending villages', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPendingVillages();
  }, []);

  const handleOpenReview = (village: PendingVillage, act: 'APPROVED' | 'REJECTED') => {
    setSelectedVillage(village);
    setAction(act);
    setRejectionReason('');
    setIsModalOpen(true);
  };

  const handleConfirm = async () => {
    if (!selectedVillage) return;
    if (action === 'REJECTED' && !rejectionReason.trim()) {
      alert('Vui lòng nhập lý do từ chối hồ sơ làng nghề');
      return;
    }

    try {
      await villageAdminApi.verifyVillage(
        selectedVillage.id,
        action === 'APPROVED',
        undefined,
        rejectionReason.trim()
      );
      setIsModalOpen(false);
      loadPendingVillages();
    } catch (err: any) {
      alert(err.message || 'Lỗi khi phê duyệt hồ sơ làng nghề');
    }
  };

  return (
    <div className="min-h-screen bg-heritage-paper p-4 sm:p-8 space-y-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Executive Header Banner */}
        <div className="bg-gradient-to-r from-[#1C2D37] via-[#243B48] to-[#1C2D37] text-white p-6 sm:p-8 rounded-3xl border border-heritage-gold shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-purple-900/80 text-purple-200 border border-purple-400/40 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-300" />
                Trung Tâm Chỉ Huy Di Sản Quốc Gia (Super Admin)
              </span>
              <span className="text-xs text-white/60 font-mono">• Node Root #01</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-heading font-bold text-white tracking-wide">
              Hệ Thống Quản Trị &amp; Giám Sát Toàn Diện Di Sản Làng Nghề
            </h1>
            <p className="text-xs sm:text-sm text-white/80 max-w-2xl leading-relaxed">
              Thẩm định hồ sơ làng nghề, quản lý chuỗi khối bất biến Merkle Root và phân tích tình hình thương mại hóa di sản văn hóa Việt Nam.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            <Button
              variant="secondary"
              size="sm"
              onClick={loadPendingVillages}
              className="bg-white/10 hover:bg-white/20 text-white border-white/20 text-xs gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Đồng Bộ Dữ Liệu</span>
            </Button>
          </div>
        </div>

        {/* 6 TOP EXECUTIVE METRICS */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          <div className="p-4 rounded-2xl bg-white border border-heritage-border shadow-2xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-heritage-subtext block">Tổng GMV Di Sản</span>
            <div className="text-xl font-heading font-bold text-heritage-red">1.48 tỷ ₫</div>
            <span className="text-[10px] text-emerald-700 font-bold block">↑ +24% tháng này</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-heritage-border shadow-2xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-heritage-subtext block">Tổng Đơn Hàng</span>
            <div className="text-xl font-heading font-bold text-heritage-indigo">342 đơn</div>
            <span className="text-[10px] text-blue-700 font-bold block">100% Escrow bảo chứng</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-heritage-border shadow-2xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-heritage-subtext block">Nghệ Nhân Active</span>
            <div className="text-xl font-heading font-bold text-heritage-gold">1.280</div>
            <span className="text-[10px] text-stone-500 font-semibold block">54 làng nghề số</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-heritage-border shadow-2xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-heritage-subtext block">Sản Phẩm Di Sản</span>
            <div className="text-xl font-heading font-bold text-heritage-indigo">4.590</div>
            <span className="text-[10px] text-stone-500 font-semibold block">Đã được cấp SKU</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-heritage-border shadow-2xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-heritage-subtext block">Lượt Quét QR</span>
            <div className="text-xl font-heading font-bold text-emerald-700 font-mono">28.450</div>
            <span className="text-[10px] text-emerald-700 font-bold block">Tỷ lệ an toàn 99.8%</span>
          </div>

          <div className="p-4 rounded-2xl bg-white border border-heritage-border shadow-2xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-heritage-subtext block">Bản Ghi On-chain</span>
            <div className="text-xl font-heading font-bold text-purple-700 font-mono">4.590</div>
            <span className="text-[10px] text-purple-700 font-bold block">12/12 Node Consensus</span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2 p-1.5 bg-heritage-surface rounded-2xl border border-heritage-border">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'OVERVIEW'
                ? 'bg-heritage-red text-white shadow-sm'
                : 'text-heritage-indigo hover:bg-white/60'
            }`}
            style={activeTab === 'OVERVIEW' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Tổng Quan Điều Hành</span>
          </button>

          <button
            onClick={() => setActiveTab('APPROVAL_QUEUE')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'APPROVAL_QUEUE'
                ? 'bg-heritage-red text-white shadow-sm'
                : 'text-heritage-indigo hover:bg-white/60'
            }`}
            style={activeTab === 'APPROVAL_QUEUE' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
          >
            <Shield className="w-4 h-4" />
            <span>Hàng Chờ Thẩm Định ({villages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('BLOCKCHAIN_MONITOR')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'BLOCKCHAIN_MONITOR'
                ? 'bg-heritage-red text-white shadow-sm'
                : 'text-heritage-indigo hover:bg-white/60'
            }`}
            style={activeTab === 'BLOCKCHAIN_MONITOR' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
          >
            <Cpu className="w-4 h-4" />
            <span>Giám Sát Blockchain Ledger</span>
          </button>

          <button
            onClick={() => setActiveTab('BI_ANALYTICS')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'BI_ANALYTICS'
                ? 'bg-heritage-red text-white shadow-sm'
                : 'text-heritage-indigo hover:bg-white/60'
            }`}
            style={activeTab === 'BI_ANALYTICS' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Phân Tích BI &amp; Thị Trường</span>
          </button>
        </div>

        {/* TAB 1: OVERVIEW */}
        {activeTab === 'OVERVIEW' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Cột 1: Biểu đồ tăng trưởng GMV */}
              <div className="lg:col-span-8 p-6 bg-white rounded-3xl border border-heritage-border shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-heading font-bold text-base text-heritage-indigo flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-heritage-red" />
                    <span>Tăng Trưởng Doanh Thu Toàn Hệ Thống (GMV)</span>
                  </h3>
                  <span className="text-xs font-mono text-heritage-subtext">2026 (Triệu VNĐ)</span>
                </div>

                <div className="flex items-end gap-3 h-52 pt-8 px-2 justify-between">
                  {[
                    { month: 'T1', val: 120, h: '30%' },
                    { month: 'T2', val: 180, h: '45%' },
                    { month: 'T3', val: 240, h: '60%' },
                    { month: 'T4', val: 310, h: '75%' },
                    { month: 'T5', val: 290, h: '70%' },
                    { month: 'T6', val: 420, h: '100%' },
                  ].map((bar, i) => (
                    <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                      <span className="text-[10px] font-mono font-bold text-heritage-indigo">{bar.val}tr</span>
                      <div 
                        className="w-full rounded-t-xl bg-heritage-red hover:bg-heritage-hoverRed transition-all"
                        style={{ height: bar.h, backgroundColor: i === 5 ? '#8B1E1E' : '#B04242' }}
                      />
                      <span className="text-xs font-bold text-heritage-indigo">{bar.month}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cột 2: Top Làng Nghề Dẫn Đầu */}
              <div className="lg:col-span-4 p-6 bg-white rounded-3xl border border-heritage-border shadow-sm space-y-4">
                <h3 className="font-heading font-bold text-base text-heritage-indigo">
                  Làng Nghề Tiêu Biểu Tháng Này
                </h3>
                <div className="space-y-3">
                  {[
                    { name: 'Làng Gốm Bát Tràng', orders: '142 đơn', gmv: '680 triệu ₫', percent: '46%' },
                    { name: 'Làng Lụa Vạn Phúc', orders: '98 đơn', gmv: '410 triệu ₫', percent: '28%' },
                    { name: 'Làng Mộc Đồng Kỵ', orders: '54 đơn', gmv: '250 triệu ₫', percent: '17%' },
                    { name: 'Đúc Đồng Ngũ Xã', orders: '48 đơn', gmv: '140 triệu ₫', percent: '9%' }
                  ].map((v, idx) => (
                    <div key={idx} className="p-3 rounded-2xl bg-heritage-surface border border-heritage-border text-xs space-y-1">
                      <div className="flex justify-between font-bold text-heritage-indigo">
                        <span>{v.name}</span>
                        <span className="text-heritage-red font-mono">{v.gmv}</span>
                      </div>
                      <div className="flex justify-between text-[11px] text-heritage-subtext">
                        <span>{v.orders}</span>
                        <span>{v.percent} thị phần</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: APPROVAL QUEUE */}
        {activeTab === 'APPROVAL_QUEUE' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="bg-white rounded-3xl border border-heritage-border shadow-sm overflow-hidden">
              <div className="p-5 bg-heritage-surface border-b border-heritage-border flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-bold text-sm uppercase text-heritage-indigo tracking-wider">
                    Hàng Chờ Xét Duyệt Hồ Sơ Làng Nghề Di Sản ({villages.length})
                  </h3>
                  <p className="text-xs text-heritage-subtext mt-0.5">
                    Kiểm tra căn cứ pháp lý, quyết định công nhận làng nghề truyền thống trước khi phê duyệt.
                  </p>
                </div>
              </div>

              {isLoading ? (
                <div className="text-center py-16">
                  <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-heritage-red mx-auto"></div>
                  <p className="mt-3 text-xs text-heritage-subtext">Đang tải danh sách thẩm định...</p>
                </div>
              ) : villages.length === 0 ? (
                <div className="text-center py-16 space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                  <h4 className="font-heading font-bold text-base text-heritage-indigo">
                    Tất Cả Hồ Sơ Đã Được Thẩm Định Hoàn Tất
                  </h4>
                  <p className="text-xs text-heritage-subtext">
                    Hiện tại không có hồ sơ làng nghề nào đang chờ xét duyệt.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-heritage-border">
                  {villages.map((village) => (
                    <div key={village.id} className="p-6 hover:bg-stone-50/50 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-2 max-w-2xl">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                            CHỜ PHÊ DUYỆT
                          </span>
                          <span className="text-xs text-heritage-subtext font-mono">
                            Ngày nộp: {new Date(village.createdAt).toLocaleDateString('vi-VN')}
                          </span>
                        </div>

                        <h4 className="font-heading font-bold text-lg text-heritage-indigo">
                          {village.name}
                        </h4>

                        <div className="flex items-center gap-4 text-xs text-heritage-subtext">
                          <span className="flex items-center gap-1 font-semibold text-heritage-red">
                            <MapPin className="w-3.5 h-3.5" />
                            {village.province}
                          </span>
                          <span>Tọa độ: [{village.latitude}, {village.longitude}]</span>
                        </div>

                        <p className="text-xs text-gray-600 leading-relaxed font-sans line-clamp-2">
                          {village.historicalSummary}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => handleOpenReview(village, 'REJECTED')}
                          className="text-xs text-red-700 hover:bg-red-50 border-red-200 font-bold"
                        >
                          <XCircle className="w-4 h-4 mr-1" />
                          Từ Chối
                        </Button>

                        <Button
                          variant="heritage"
                          size="sm"
                          onClick={() => handleOpenReview(village, 'APPROVED')}
                          className="text-xs font-bold shadow-sm bg-emerald-700 hover:bg-emerald-800"
                        >
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Phê Duyệt Làng Nghề
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: BLOCKCHAIN MONITOR */}
        {activeTab === 'BLOCKCHAIN_MONITOR' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="p-6 bg-heritage-indigo text-white rounded-3xl border border-heritage-gold shadow-xl space-y-6">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="text-xs uppercase tracking-widest text-heritage-gold font-bold">
                    Phân Hệ Giám Sát Sổ Cái Chuỗi Khối
                  </span>
                  <h3 className="font-heading font-bold text-xl text-white mt-0.5">
                    Hạ Tầng Blockchain Di Sản Việt Nam (Consensus Network)
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-xs font-mono font-bold text-emerald-300">
                    MẠNG LƯỚI KHỎE MẠNH (100% HEALTHY)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                  <span className="text-[10px] text-white/60">BLOCK HEIGHT</span>
                  <div className="text-lg text-heritage-gold font-bold">#4,892,104</div>
                  <span className="text-[10px] text-white/50">Thời gian tạo khối: 2.1s</span>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                  <span className="text-[10px] text-white/60">MERKLE ROOT REVIEWS</span>
                  <div className="text-lg text-emerald-300 font-bold">4.590 Batches</div>
                  <span className="text-[10px] text-white/50">Gom hash bất đồng bộ</span>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                  <span className="text-[10px] text-white/60">KHIẾU NẠI / DISPUTES</span>
                  <div className="text-lg text-white font-bold">0 Vụ Việc</div>
                  <span className="text-[10px] text-emerald-400">Escrow giải quyết 100%</span>
                </div>
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1">
                  <span className="text-[10px] text-white/60">GAS PRICE TRUNG BÌNH</span>
                  <div className="text-lg text-white font-bold">0.0012 Gwei</div>
                  <span className="text-[10px] text-white/50">Zero Carbon Heritage</span>
                </div>
              </div>

              {/* Bảng giao dịch gần nhất */}
              <div className="space-y-3 pt-2">
                <h4 className="font-bold text-sm text-white">Giao Dịch Đăng Ký Hộ Chiếu Mới Nhất</h4>
                <div className="space-y-2 text-xs font-mono">
                  {[
                    { tx: '0x8f3c7a2b9e1d4f6a0c5b8e2a1d4f6a0c5b8e2a1d4f6a0c5b8e2a1d4f6a0c5b8e', block: '#4892104', type: 'MINT_PASSPORT', code: 'VN-BT882194', time: '1 phút trước' },
                    { tx: '0x1a4b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b', block: '#4892103', type: 'MERKLE_BATCH', code: 'BATCH-VP-02', time: '5 phút trước' },
                    { tx: '0x7e6d5c4b3a2f1e0d9c8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d', block: '#4892101', type: 'ESCROW_RELEASE', code: 'ORD-9821', time: '12 phút trước' }
                  ].map((row, i) => (
                    <div key={i} className="p-3 rounded-xl bg-black/30 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                          {row.type}
                        </span>
                        <span className="text-heritage-gold truncate max-w-xs">{row.tx}</span>
                      </div>
                      <div className="flex items-center gap-4 text-white/70">
                        <span>{row.code}</span>
                        <span>{row.block}</span>
                        <span>{row.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: BI ANALYTICS */}
        {activeTab === 'BI_ANALYTICS' && (
          <div className="space-y-6 animate-in fade-in duration-200">
            <div className="p-6 bg-white rounded-3xl border border-heritage-border shadow-sm space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-heritage-border pb-4">
                <div>
                  <h3 className="font-heading font-bold text-lg text-heritage-indigo">
                    Báo Cáo Phân Tích Kinh Doanh &amp; Hành Vi Người Sưu Tầm
                  </h3>
                  <p className="text-xs text-heritage-subtext mt-0.5">
                    Dữ liệu tổng hợp từ các đơn vị kinh doanh di sản số trên toàn quốc
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="text-heritage-subtext font-bold">Bộ lọc khu vực:</span>
                  <select className="bg-heritage-surface border border-heritage-border rounded-xl px-3 py-1.5 font-bold text-heritage-indigo focus:outline-none">
                    <option>Toàn Quốc (3 Miền)</option>
                    <option>Bắc Bộ (Hà Nội, Bắc Ninh)</option>
                    <option>Trung Bộ (Đà Nẵng, Huế)</option>
                    <option>Nam Bộ (Ninh Thuận, Đồng Tháp)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-border space-y-2">
                  <span className="text-xs font-bold text-heritage-subtext">Tỷ Lệ Chuyển Đổi (Conversion Rate)</span>
                  <div className="text-3xl font-heading font-bold text-heritage-red">4.62%</div>
                  <p className="text-[11px] text-gray-500">Khách truy cập xem tác phẩm 3D có tỷ lệ đặt mua cao gấp 3.2 lần ảnh thông thường.</p>
                </div>

                <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-border space-y-2">
                  <span className="text-xs font-bold text-heritage-subtext">Khách Hàng Quay Lại (Repeat Rate)</span>
                  <div className="text-3xl font-heading font-bold text-heritage-indigo">38.4%</div>
                  <p className="text-[11px] text-gray-500">Người sưu tầm độc bản có xu hướng mua tiếp tác phẩm cùng làng nghề trong vòng 6 tháng.</p>
                </div>

                <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-border space-y-2">
                  <span className="text-xs font-bold text-heritage-subtext">Độ Hài Lòng Sau Ký Quỹ Escrow</span>
                  <div className="text-3xl font-heading font-bold text-emerald-700">99.7%</div>
                  <p className="text-[11px] text-gray-500">Chính sách tạm giữ tiền 7 ngày tạo dựng niềm tin tuyệt đối cho người sưu tầm.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Xác Nhận Phê Duyệt / Từ Chối Chuẩn BHTT */}
        {isModalOpen && selectedVillage && (
          <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200 space-y-4">
              <div className="flex items-center justify-between border-b pb-3">
                <span className="font-heading font-bold text-sm text-heritage-indigo uppercase">
                  BHTT • THẨM ĐỊNH LÀNG NGHỀ DI SẢN
                </span>
                <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2 text-xs">
                <p className="text-gray-600">
                  Làng nghề thẩm định: <strong className="text-heritage-indigo font-bold">{selectedVillage.name}</strong> ({selectedVillage.province})
                </p>

                {action === 'APPROVED' ? (
                  <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-900 space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Xác nhận phê duyệt làng nghề di sản quốc gia
                    </p>
                    <p className="text-xs text-emerald-700 leading-relaxed">
                      Hệ thống sẽ kích hoạt thẩm quyền quản trị của Ban Quản Lý, cho phép phát hành Hộ chiếu số và phân phối sản phẩm ra thị trường.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-black mb-1">
                      Lý do từ chối hồ sơ <span className="text-red-500">* (Bắt buộc theo chuẩn BHTT)</span>
                    </label>
                    <textarea
                      rows={3}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="VD: Thiếu văn bản công nhận làng nghề cấp tỉnh..."
                      className="w-full px-4 py-2 text-xs border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-heritage-indigo"
                    />
                  </div>
                )}
              </div>

              <div className="pt-3 border-t flex items-center justify-end gap-3">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs font-bold"
                >
                  THOÁT
                </Button>
                <Button
                  variant="heritage"
                  size="sm"
                  onClick={handleConfirm}
                  className={`text-xs font-bold shadow-sm ${
                    action === 'APPROVED' ? 'bg-emerald-700 hover:bg-emerald-800' : 'bg-red-700 hover:bg-red-800'
                  }`}
                >
                  LƯU DỮ LIỆU &amp; {action === 'APPROVED' ? 'DUYỆT' : 'TỪ CHỐI'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
