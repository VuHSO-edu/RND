import React, { useState, useEffect } from 'react';
import { 
  Users, CheckCircle2, AlertCircle, MapPin, Plus, Search, 
  UserCheck, UserX, Printer, Shield, RefreshCw,
  PackageCheck, Award, Phone, Clock, User, X
} from 'lucide-react';
import { Modal } from 'antd';
import { villageAdminApi, ArtisanItem, VillageStats } from '../../../services/villageAdminApi';
import { useAuthStore } from '../../../stores/useAuthStore';
import { apiClient } from '../../../services/apiClient';
import { BatchManagementModal } from '../../passport/components/BatchManagementModal';
import { HeritagePageHeader } from '../../../components/ui/HeritagePageHeader';
import { HeritageStepGuide } from '../../../components/ui/HeritageStepGuide';

export const VillageDashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  const [stats, setStats] = useState<VillageStats | null>(null);
  const [artisans, setArtisans] = useState<ArtisanItem[]>([]);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [keyword, setKeyword] = useState<string>('');
  const [debouncedKeyword, setDebouncedKeyword] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'APPROVED' | 'PENDING'>('ALL');

  // Modal states
  const [isProxyModalOpen, setIsProxyModalOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [selectedArtisan, setSelectedArtisan] = useState<ArtisanItem | null>(null);
  const [reviewAction, setReviewAction] = useState<'APPROVED' | 'REJECTED'>('APPROVED');
  const [rejectionReason, setRejectionReason] = useState('');
  const [createdProxyResult, setCreatedProxyResult] = useState<any | null>(null);

  // Proxy form state
  const [proxyName, setProxyName] = useState('');
  const [proxyTitle, setProxyTitle] = useState('Nghệ nhân Ưu tú');
  const [proxyExperience, setProxyExperience] = useState(30);
  const [proxyAddress, setProxyAddress] = useState('');
  const [proxySkills, setProxySkills] = useState('');
  const [proxyPhone, setProxyPhone] = useState('');

  // Debounce search 500ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword);
    }, 500);
    return () => clearTimeout(timer);
  }, [keyword]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const statsRes: any = await villageAdminApi.getStatistics(user?.villageId);
      setStats(statsRes.data || statsRes);

      const artisansRes: any = await villageAdminApi.getArtisans(user?.villageId);
      setArtisans(artisansRes.data || artisansRes);

      const prodRes: any = await apiClient.get('/products');
      if (prodRes?.data) {
        setProductsList(prodRes.data);
      }
    } catch (err) {
      console.error('Failed to load village data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user?.villageId]);

  const filteredArtisans = artisans.filter((a) => {
    const matchKeyword =
      !debouncedKeyword ||
      a.user?.fullName?.toLowerCase().includes(debouncedKeyword.toLowerCase()) ||
      a.title?.toLowerCase().includes(debouncedKeyword.toLowerCase()) ||
      a.workshopAddress?.toLowerCase().includes(debouncedKeyword.toLowerCase());

    if (statusFilter === 'ALL') return matchKeyword;
    if (statusFilter === 'APPROVED') return matchKeyword && (a.verificationStatus === 'APPROVED' || a.verificationStatus === 'VERIFIED');
    if (statusFilter === 'PENDING') return matchKeyword && a.verificationStatus === 'PENDING';
    return matchKeyword;
  });

  const handleOpenReview = (artisan: ArtisanItem, action: 'APPROVED' | 'REJECTED') => {
    setSelectedArtisan(artisan);
    setReviewAction(action);
    setRejectionReason('');
    setIsReviewModalOpen(true);
  };

  const handleConfirmReview = async () => {
    if (!selectedArtisan) return;
    if (reviewAction === 'REJECTED' && !rejectionReason.trim()) {
      Modal.warning({
        title: 'BHTT',
        content: 'Vui lòng nhập lý do từ chối hồ sơ nghệ nhân theo chuẩn BHTT.',
      });
      return;
    }

    try {
      await villageAdminApi.reviewArtisan(selectedArtisan.id, reviewAction, rejectionReason.trim());
      setIsReviewModalOpen(false);
      Modal.success({
        title: 'BHTT',
        content: reviewAction === 'APPROVED' ? 'Đã phê duyệt hồ sơ nghệ nhân thành công!' : 'Đã từ chối hồ sơ nghệ nhân.',
      });
      loadData();
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Lỗi khi cập nhật trạng thái hồ sơ.',
      });
    }
  };

  const handleCreateProxy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proxyName.trim() || !proxyAddress.trim()) {
      Modal.warning({
        title: 'BHTT',
        content: 'Vui lòng nhập đầy đủ họ tên và địa chỉ xưởng chế tác của nghệ nhân.',
      });
      return;
    }
    try {
      const res: any = await villageAdminApi.createProxyArtisan({
        fullName: proxyName.trim(),
        title: proxyTitle.trim(),
        experienceYears: Number(proxyExperience),
        workshopAddress: proxyAddress.trim(),
        specialtySkills: proxySkills.trim(),
        phone: proxyPhone.trim() || undefined,
        villageId: user?.villageId
      });
      setCreatedProxyResult(res.data || res);
      setProxyName('');
      setProxyAddress('');
      setProxySkills('');
      setProxyPhone('');
      loadData();
    } catch (err: any) {
      Modal.error({
        title: 'BHTT',
        content: err.message || 'Không thể tạo tài khoản đại diện nghệ nhân.',
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#FBF9F5] p-4 sm:p-8" style={{ fontFamily: 'Be Vietnam Pro, sans-serif' }}>
      <div className="max-w-7xl mx-auto space-y-6">
        <HeritagePageHeader
          breadcrumbs={[
            { label: 'Trang chủ', path: '/' },
            { label: 'Quản Lý Làng Nghề (Village Admin)' },
          ]}
          title={stats?.villageName || 'Ban Quản Lý Làng Nghề Di Sản Bát Tràng'}
          subtitle="Phân hệ quản trị nghệ nhân trực thuộc, thẩm định hồ sơ chất liệu và phê duyệt lô xuất xưởng Merkle Root lên mạng Blockchain."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setIsBatchModalOpen(true)}
                className="px-4 py-2.5 bg-[#2C7A7B] hover:bg-[#236364] text-white rounded-[8px] text-[13px] font-bold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <PackageCheck className="w-4 h-4" />
                QUẢN LÝ LÔ &amp; MERKLE ROOT
              </button>
              <button
                onClick={() => {
                  setCreatedProxyResult(null);
                  setIsProxyModalOpen(true);
                }}
                className="px-4 py-2.5 bg-[#8B1E1E] hover:bg-[#731818] text-white rounded-[8px] text-[13px] font-bold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                TẠO HỘ NGHỆ NHÂN CAO TUỔI
              </button>
              <button
                onClick={loadData}
                className="p-2.5 bg-white hover:bg-stone-100 text-[#1A365D] border border-[#E5DCCB] rounded-[8px] transition-colors cursor-pointer"
                title="Làm mới dữ liệu"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>
          }
        />

        <HeritageStepGuide
          storageKey="village_admin_guide"
          title="Quy trình thẩm định & bảo chứng của Ban Quản Lý Làng Nghề"
          steps={[
            {
              stepNumber: 1,
              title: 'Thẩm định hồ sơ Nghệ nhân',
              description: 'Xác minh thâm niên, địa chỉ xưởng trong địa giới làng và phê duyệt quyền phát hành Hộ chiếu số.',
            },
            {
              stepNumber: 2,
              title: 'Tạo hộ Nghệ nhân cao tuổi (Proxy)',
              description: 'Khởi tạo hồ sơ đại diện và in phiếu bảo hộ cho các nghệ nhân lão thành chưa sử dụng điện thoại thông minh.',
            },
            {
              stepNumber: 3,
              title: 'Duyệt Lô xuất xưởng & Ghi Merkle Root',
              description: 'Kiểm định lô sản phẩm, ký duyệt để hệ thống tự động gom mã băm Merkle Root và đẩy lên Blockchain bất đồng bộ.',
            },
          ]}
        />

        {/* 4 Chỉ Số Tóm Tắt (Metric Cards chuẩn Neo-Heritage) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-[8px] border border-[#E5DCCB] border-t-4 border-t-[#1A365D] shadow-sm flex items-center gap-3">
            <div className="w-12 h-12 rounded-[8px] bg-[#FBF9F5] border border-[#E5DCCB] text-[#1A365D] flex items-center justify-center font-bold">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-black">{stats?.totalArtisans ?? 0}</div>
              <div className="text-[12px] text-stone-600 font-medium">Tổng Nghệ Nhân</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[8px] border border-[#E5DCCB] border-t-4 border-t-[#2C7A7B] shadow-sm flex items-center gap-3">
            <div className="w-12 h-12 rounded-[8px] bg-[#FBF9F5] border border-[#E5DCCB] text-[#2C7A7B] flex items-center justify-center font-bold">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-black">{stats?.approvedArtisans ?? 0}</div>
              <div className="text-[12px] text-stone-600 font-medium">Đã Phê Duyệt</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[8px] border border-[#E5DCCB] border-t-4 border-t-[#B7791F] shadow-sm flex items-center gap-3">
            <div className="w-12 h-12 rounded-[8px] bg-[#FBF9F5] border border-[#E5DCCB] text-[#B7791F] flex items-center justify-center font-bold">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-black">{stats?.pendingArtisans ?? 0}</div>
              <div className="text-[12px] text-stone-600 font-medium">Chờ Thẩm Định</div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[8px] border border-[#E5DCCB] border-t-4 border-t-[#8B1E1E] shadow-sm flex items-center gap-3">
            <div className="w-12 h-12 rounded-[8px] bg-[#FBF9F5] border border-[#E5DCCB] text-[#8B1E1E] flex items-center justify-center font-bold">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-black">{stats?.coverageRadiusMeters ?? 5000}m</div>
              <div className="text-[12px] text-stone-600 font-medium">Bán Kính Quản Lý</div>
            </div>
          </div>
        </div>

        {/* Bảng Dữ Liệu & Bộ Lọc Chuẩn BHTT */}
        <div className="bg-white rounded-[8px] border border-[#E5DCCB] shadow-sm overflow-hidden">
          <div className="p-4 border-b border-[#E5DCCB] flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#FBF9F5]">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Tìm họ tên, danh hiệu, xưởng..."
                className="w-full pl-9 pr-3 py-2 text-[13px] text-[#1677ff] border border-stone-300 rounded-[8px] focus:outline-none focus:border-[#1677ff] bg-white"
              />
            </div>

            <div className="flex items-center gap-1.5 w-full sm:w-auto">
              <button
                onClick={() => setStatusFilter('ALL')}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-bold transition-all ${
                  statusFilter === 'ALL'
                    ? 'bg-[#1A365D] text-white shadow-sm'
                    : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                }`}
              >
                Tất cả ({artisans.length})
              </button>
              <button
                onClick={() => setStatusFilter('APPROVED')}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-bold transition-all ${
                  statusFilter === 'APPROVED'
                    ? 'bg-[#2C7A7B] text-white shadow-sm'
                    : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                }`}
              >
                Đã duyệt
              </button>
              <button
                onClick={() => setStatusFilter('PENDING')}
                className={`px-3 py-1.5 rounded-[8px] text-xs font-bold transition-all ${
                  statusFilter === 'PENDING'
                    ? 'bg-[#B7791F] text-white shadow-sm'
                    : 'bg-white border border-stone-300 text-stone-700 hover:bg-stone-100'
                }`}
              >
                Chờ duyệt
              </button>
            </div>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-[13px] text-left">
              <thead className="bg-stone-100 text-black border-b border-stone-200 text-[12px] uppercase">
                <tr>
                  <th className="py-3 px-4 w-[60px] text-center">STT</th>
                  <th className="py-3 px-4">Nghệ Nhân &amp; Danh Hiệu</th>
                  <th className="py-3 px-4">Xưởng Chế Tác</th>
                  <th className="py-3 px-4 text-right">Thâm Niên</th>
                  <th className="py-3 px-4 text-center">Ủy Quyền Hộ</th>
                  <th className="py-3 px-4 text-center">Trạng Thái</th>
                  <th className="py-3 px-4 w-[130px] text-center">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-stone-800">
                {filteredArtisans.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-stone-400">
                      Không tìm thấy nghệ nhân nào phù hợp tiêu chí.
                    </td>
                  </tr>
                ) : (
                  filteredArtisans.map((artisan, index) => (
                    <tr 
                      key={artisan.id}
                      className="hover:bg-stone-100 transition-colors"
                    >
                      <td className="py-3 px-4 text-center font-bold text-stone-500 w-[60px]">
                        {index + 1}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-bold text-black text-[13px]">
                          {artisan.user?.fullName}
                        </div>
                        <div className="text-[11px] text-[#1A365D] font-semibold">
                          {artisan.title}
                        </div>
                        {artisan.user?.phone && (
                          <div className="text-[11px] text-stone-500">
                            SĐT: {artisan.user.phone}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-stone-600">
                        {artisan.workshopAddress}
                      </td>
                      <td className="py-3 px-4 font-bold text-black text-right">
                        {artisan.experienceYears} năm
                      </td>
                      <td className="py-3 px-4 text-center">
                        {artisan.managedByVillageAdmin ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">
                            <Shield className="w-3 h-3" /> Đại diện
                          </span>
                        ) : (
                          <span className="text-stone-400 text-xs">Tự quản</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-center">
                        {artisan.verificationStatus === 'APPROVED' || artisan.verificationStatus === 'VERIFIED' ? (
                          <span className="px-2.5 py-1 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            Đã phê duyệt
                          </span>
                        ) : artisan.verificationStatus === 'REJECTED' ? (
                          <span className="px-2.5 py-1 rounded text-[11px] font-bold bg-red-100 text-red-800" title={artisan.rejectionReason}>
                            Từ chối
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 rounded text-[11px] font-bold bg-amber-100 text-amber-800">
                            Chờ duyệt
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 w-[130px] text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {artisan.verificationStatus === 'PENDING' ? (
                            <>
                              <button
                                onClick={() => handleOpenReview(artisan, 'APPROVED')}
                                className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded transition-colors"
                                title="Phê duyệt hồ sơ"
                              >
                                <UserCheck className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleOpenReview(artisan, 'REJECTED')}
                                className="p-1.5 text-[#C53030] hover:bg-red-50 rounded transition-colors"
                                title="Từ chối hồ sơ kèm lý do"
                              >
                                <UserX className="w-4 h-4" />
                              </button>
                            </>
                          ) : (
                            <span className="text-stone-400 text-xs">-</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="md:hidden divide-y divide-stone-200">
            {filteredArtisans.length === 0 ? (
              <div className="py-8 text-center text-stone-400 text-xs">
                Chưa có nghệ nhân nào phù hợp.
              </div>
            ) : (
              filteredArtisans.map((artisan) => (
                <div key={artisan.id} className="p-4 space-y-2.5 bg-white">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-bold text-black text-sm">{artisan.user?.fullName}</div>
                      <div className="text-xs text-[#1A365D] font-semibold">{artisan.title}</div>
                    </div>
                    {artisan.verificationStatus === 'APPROVED' || artisan.verificationStatus === 'VERIFIED' ? (
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                        Đã duyệt
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800">
                        Chờ duyệt
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-stone-600 space-y-1">
                    <p className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-[#8B1E1E]" /> {artisan.workshopAddress}</p>
                    <p className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-[#B7791F]" /> {artisan.experienceYears} năm kinh nghiệm {artisan.managedByVillageAdmin ? '• Quản lý đại diện' : ''}</p>
                  </div>

                  {artisan.verificationStatus === 'PENDING' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => handleOpenReview(artisan, 'APPROVED')}
                        className="flex-1 py-2 rounded-[8px] bg-[#2C7A7B] text-white text-xs font-bold shadow-sm"
                      >
                        Duyệt Hồ Sơ
                      </button>
                      <button
                        onClick={() => handleOpenReview(artisan, 'REJECTED')}
                        className="flex-1 py-2 rounded-[8px] bg-[#C53030] text-white text-xs font-bold shadow-sm"
                      >
                        Từ Chối
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="p-3 bg-[#FBF9F5] border-t border-[#E5DCCB] text-xs text-stone-600 flex items-center justify-between">
            <span>Tổng số: <strong>{filteredArtisans.length}</strong> / {artisans.length} bản ghi</span>
            <span className="font-sans">Chuẩn dữ liệu BHTT</span>
          </div>
        </div>
      </div>

      {/* MODAL 1: TẠO HỘ NGHỆ NHÂN CAO TUỔI (Proxy Artisan Modal chuẩn Neo-Heritage) */}
      {isProxyModalOpen && (
        <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full sm:max-w-2xl bg-white rounded-t-[8px] sm:rounded-[8px] shadow-xl flex flex-col overflow-hidden max-h-[92vh] sm:max-h-[88vh] border border-[#E5DCCB]">
            <div className="h-[56px] min-h-[56px] px-6 bg-[#8B1E1E] text-white flex items-center justify-between border-b border-[#E5DCCB] shrink-0">
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-[13px] tracking-wider uppercase text-amber-300">BHTT</span>
                <span className="text-white/40">•</span>
                <span className="text-[13px] font-bold tracking-wide">CẤP PHÁT TÀI KHOẢN ĐẠI DIỆN NGHỆ NHÂN</span>
              </div>
              <button
                onClick={() => setIsProxyModalOpen(false)}
                className="w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all"
                title="Đóng (Esc)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createdProxyResult ? (
              <div className="p-6 space-y-5 overflow-y-auto bg-[#FBF9F5]">
                <div className="p-5 bg-emerald-50 border border-emerald-200 rounded-[8px] text-emerald-900 text-center space-y-2">
                  <div className="w-12 h-12 bg-emerald-700 text-white rounded-[8px] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="text-base font-bold text-emerald-950">TẠO TÀI KHOẢN ĐẠI DIỆN THÀNH CÔNG!</div>
                  <p className="text-xs text-emerald-800 max-w-md mx-auto">
                    Hồ sơ nghệ nhân đã được liên kết trực tiếp với Ban Quản Lý Làng Nghề và tự động kích hoạt trạng thái phê duyệt.
                  </p>
                </div>

                <div className="p-6 bg-white border-2 border-dashed border-[#B7791F] rounded-[8px] text-center space-y-3">
                  <div className="text-xs font-bold text-[#8B1E1E] uppercase tracking-widest flex items-center justify-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#8B1E1E]" />
                    <span>MÃ KÍCH HOẠT / IN PHIẾU BẢO HỘ</span>
                  </div>
                  <div className="text-3xl font-mono font-black text-[#8B1E1E] tracking-widest bg-[#FBF9F5] py-2.5 px-4 rounded border border-[#E5DCCB] inline-block">
                    {createdProxyResult.activationCode}
                  </div>
                  <div className="text-xs text-stone-600">
                    Nghệ nhân: <span className="font-bold text-stone-900">{createdProxyResult.fullName}</span> ({createdProxyResult.title})
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-200">
                  <button
                    onClick={() => window.print()}
                    className="px-5 py-2 bg-white border border-stone-300 hover:bg-stone-50 text-stone-700 text-[13px] font-bold rounded-[8px] flex items-center gap-2 transition-all"
                  >
                    <Printer className="w-4 h-4" /> In Phiếu Cấp
                  </button>
                  <button
                    onClick={() => {
                      setCreatedProxyResult(null);
                      setIsProxyModalOpen(false);
                    }}
                    className="px-6 py-2 bg-[#1677ff] hover:bg-blue-600 text-white text-[13px] font-bold rounded-[8px] transition-all"
                  >
                    THOÁT
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateProxy} className="p-6 overflow-y-auto space-y-4 flex-1 text-stone-800 bg-[#FBF9F5]">
                <div className="p-3.5 bg-white border border-[#E5DCCB] rounded-[8px] flex items-center justify-between text-xs text-[#1A365D]">
                  <span>Dành cho nghệ nhân cao tuổi chưa quen sử dụng điện thoại thông minh — Ban Quản Lý hỗ trợ đại diện 100%.</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-[#8B1E1E] uppercase tracking-wide shrink-0 ml-2">
                    Ủy Quyền Làng Nghề
                  </span>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-black mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-[#8B1E1E]" />
                      Họ và tên nghệ nhân <span className="text-red-500">*</span>
                    </span>
                    <span className="text-[11px] font-normal text-stone-500">Tên trên giấy chứng nhận / CCCD</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={proxyName}
                    onChange={(e) => setProxyName(e.target.value)}
                    placeholder="VD: Nguyễn Văn Gốm"
                    className="w-full px-3.5 py-2 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-[8px] text-[13px]"
                    autoFocus
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[13px] font-bold text-black mb-1.5 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-[#B7791F]" />
                      Danh hiệu / Chức danh <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={proxyTitle}
                      onChange={(e) => setProxyTitle(e.target.value)}
                      placeholder="VD: Nghệ nhân Ưu tú"
                      className="w-full px-3.5 py-2 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-[8px] text-[13px]"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {['Nghệ nhân Ưu tú', 'Nghệ nhân Nhân dân', 'Thợ Giỏi Làng Nghề', 'Nghệ Nhân Dân Gian'].map(title => (
                        <button
                          key={title}
                          type="button"
                          onClick={() => setProxyTitle(title)}
                          className={`text-[11px] px-2.5 py-1 rounded border font-medium transition-all ${
                            proxyTitle === title
                              ? 'bg-[#8B1E1E] text-white border-[#8B1E1E]'
                              : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-300'
                          }`}
                        >
                          {title}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[13px] font-bold text-black mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#1A365D]" />
                      Năm thâm niên làm nghề
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="80"
                      value={proxyExperience}
                      onChange={(e) => setProxyExperience(Math.max(1, Number(e.target.value)))}
                      className="w-full px-3.5 py-2 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-[8px] text-[13px]"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {[15, 25, 35, 50].map(yr => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setProxyExperience(yr)}
                          className={`text-[11px] px-2.5 py-1 rounded border font-medium transition-all ${
                            proxyExperience === yr
                              ? 'bg-[#1A365D] text-white border-[#1A365D]'
                              : 'bg-white hover:bg-stone-100 text-stone-700 border-stone-300'
                          }`}
                        >
                          {yr} năm
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-black mb-1.5 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#8B1E1E]" />
                    Địa chỉ xưởng chế tác <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={proxyAddress}
                    onChange={(e) => setProxyAddress(e.target.value)}
                    placeholder="VD: Số 18 Thôn 1 Làng Cổ Bát Tràng, Gia Lâm, Hà Nội"
                    className="w-full px-3.5 py-2 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-[8px] text-[13px]"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-black mb-1.5">
                    Kỹ thuật tinh hoa đặc trưng
                  </label>
                  <textarea
                    rows={2}
                    value={proxySkills}
                    onChange={(e) => setProxySkills(e.target.value)}
                    placeholder="VD: Vuốt tay men rạn cổ, phục dựng men hoàng tộc triều Nguyễn..."
                    className="w-full px-3.5 py-2 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-[8px] text-[13px]"
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-bold text-black mb-1.5 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-[#2C7A7B]" />
                      Số điện thoại liên hệ
                    </span>
                    <span className="text-[11px] font-normal text-stone-500">Không bắt buộc nếu nghệ nhân không dùng ĐT</span>
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={proxyPhone}
                    onChange={(e) => setProxyPhone(e.target.value)}
                    placeholder="0988xxxxxx (hoặc để trống)"
                    className="w-full px-3.5 py-2 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-[8px] text-[13px]"
                  />
                </div>

                <div className="pt-4 flex items-center justify-end gap-3 border-t border-stone-200">
                  <button
                    type="button"
                    onClick={() => setIsProxyModalOpen(false)}
                    className="px-6 py-2 rounded-[8px] text-[13px] font-bold text-white bg-[#1677ff] hover:bg-blue-600 transition-all"
                  >
                    THOÁT
                  </button>
                  <button
                    type="submit"
                    className="px-7 py-2 rounded-[8px] text-[13px] font-bold text-white bg-[#1677ff] hover:bg-blue-600 shadow-sm transition-all"
                  >
                    LƯU DỮ LIỆU
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: THẨM ĐỊNH HỒ SƠ NGHỆ NHÂN */}
      {isReviewModalOpen && selectedArtisan && (
        <div className="fixed inset-0 z-[10000] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4">
          <div className="w-full sm:max-w-lg bg-white rounded-t-[8px] sm:rounded-[8px] shadow-xl flex flex-col overflow-hidden border border-[#E5DCCB]">
            <div className={`h-[56px] min-h-[56px] px-6 text-white flex items-center justify-between border-b border-[#E5DCCB] shrink-0 ${
              reviewAction === 'APPROVED' ? 'bg-[#2C7A7B]' : 'bg-[#8B1E1E]'
            }`}>
              <div className="flex items-center gap-2.5">
                <span className="font-bold text-[13px] tracking-wider uppercase text-amber-300">BHTT</span>
                <span className="text-white/40">•</span>
                <span className="text-[13px] font-bold tracking-wide">
                  {reviewAction === 'APPROVED' ? 'PHÊ DUYỆT HỒ SƠ NGHỆ NHÂN' : 'TỪ CHỐI HỒ SƠ NGHỆ NHÂN'}
                </span>
              </div>
              <button
                onClick={() => setIsReviewModalOpen(false)}
                className="w-8 h-8 rounded bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 bg-[#FBF9F5]">
              <div className="p-4 bg-white border border-[#E5DCCB] rounded-[8px] text-xs space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-stone-500 uppercase text-[11px]">Hồ sơ thẩm định:</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-stone-100 text-[#1A365D]">
                    ID #{selectedArtisan.id}
                  </span>
                </div>
                <div className="text-sm font-bold text-black">{selectedArtisan.user?.fullName}</div>
                <div className="text-[#1A365D] font-semibold">{selectedArtisan.title}</div>
                <div className="text-stone-600 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#8B1E1E] shrink-0" />
                  <span>{selectedArtisan.workshopAddress}</span>
                </div>
              </div>

              {reviewAction === 'REJECTED' && (
                <div className="space-y-2">
                  <label className="block text-[13px] font-bold text-black mb-1">
                    Lý do từ chối <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    placeholder="Mô tả cụ thể lý do từ chối để nghệ nhân bổ sung hồ sơ..."
                    className="w-full px-3.5 py-2 text-[#1677ff] font-semibold bg-white border border-stone-300 rounded-[8px] text-[13px]"
                    autoFocus
                  />

                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Hồ sơ thiếu bằng khen hoặc danh hiệu làng nghề.',
                      'Địa chỉ xưởng chế tác nằm ngoài phạm vi địa giới làng.',
                      'Ảnh chứng thực tác phẩm chưa đúng quy cách.',
                      'Trùng lặp thông tin với nghệ nhân khác trong xưởng.'
                    ].map(reason => (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setRejectionReason(reason)}
                        className="text-[11px] px-2.5 py-1 bg-white hover:bg-red-50 hover:text-[#C53030] rounded text-stone-700 border border-stone-300 transition-all text-left"
                      >
                        • {reason}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {reviewAction === 'APPROVED' && (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-[8px] text-xs text-emerald-900 space-y-1">
                  <p className="font-bold flex items-center gap-1.5 text-emerald-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                    Xác nhận phê duyệt nghệ nhân làng nghề
                  </p>
                  <p className="text-emerald-800 leading-relaxed">
                    Nghệ nhân sẽ được cấp quyền khai báo tác phẩm (SKU), xuất tem Hộ chiếu số và kích hoạt Ví điện tử ký quỹ Escrow.
                  </p>
                </div>
              )}

              <div className="pt-3 flex items-center justify-end gap-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsReviewModalOpen(false)}
                  className="px-5 py-2 rounded-[8px] text-[13px] font-bold text-white bg-[#1677ff] hover:bg-blue-600 transition-all"
                >
                  THOÁT
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReview}
                  className="px-6 py-2 rounded-[8px] text-[13px] font-bold text-white bg-[#1677ff] hover:bg-blue-600 shadow-sm transition-all"
                >
                  LƯU DỮ LIỆU
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Quản lý Lô Xuất Xưởng & Merkle Root */}
      <BatchManagementModal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        villageId={user?.villageId || 1}
        products={productsList}
      />
    </div>
  );
};
