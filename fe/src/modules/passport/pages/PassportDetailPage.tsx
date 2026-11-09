import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ShieldCheck, AlertTriangle, Video, History, QrCode, Share2, 
  Award, Flame, CheckCircle2, Camera, 
  Upload, Download, BookOpen, Volume2, VolumeX,
  ExternalLink, ShieldAlert
} from 'lucide-react';
import { lookupPassport, HeritagePassport } from '../../../services/heritageApi';
import { ArtworkMagnifier } from '../../../components/passport/ArtworkMagnifier';
import { SmartImage } from '../../../components/common/SmartImage';
import { VIETNAM_HERITAGE_VIDEOS, VIETNAM_ARTISAN_PORTRAITS } from '../../../constants/vietnamHeritageMedia';
import { CertificateModal } from '../../../components/passport/CertificateModal';
import { AntiCounterfeitTester } from '../../../components/passport/AntiCounterfeitTester';
import { DigitalPassport3DModal } from '../../../components/passport/DigitalPassport3DModal';
import { QrScannerModal } from '../components/QrScannerModal';
import { QrExportModal } from '../components/QrExportModal';
import { Badge } from '../../../components/ui/Badge';
import { Button } from '../../../components/ui/Button';
import { toast } from 'sonner';

interface PassportDetailPageProps {
  initialCode?: string;
}

export const PassportDetailPage: React.FC<PassportDetailPageProps> = ({ initialCode }) => {
  const { t } = useTranslation();
  const { code: routeCode } = useParams<{ code: string }>();
  
  const [passportCode, setPassportCode] = useState(initialCode || routeCode || 'VN-BT882194');
  const [passport, setPassport] = useState<HeritagePassport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals state
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [is3DPassportModalOpen, setIs3DPassportModalOpen] = useState(false);
  const [isScannerModalOpen, setIsScannerModalOpen] = useState(false);
  const [scannerInitialTab, setScannerInitialTab] = useState<'camera' | 'upload'>('camera');
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // Active view tab in passport detail: 'overview' | 'security'
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'security'>('overview');

  // Video Chapter state
  const [activeVideoChapter, setActiveVideoChapter] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const videoChapters = [
    { title: '1. Khai Thác Đất (Clay)', time: '00:15', desc: 'Lắng lọc đất sét cao lanh non qua 4 bể truyền thống, ủ dẻo tự nhiên 90 ngày.' },
    { title: '2. Chuốt Dáng (Shaping)', time: '00:45', desc: 'Vuốt tay thủ công trên bàn xoay đồng trục, tạo thế lục bình cân xứng tuyệt đối.' },
    { title: '3. Phơi Sấy (Drying)', time: '01:10', desc: 'Phơi sấy chậm trong bóng râm làng nghề, giữ nguyên thớ đất không rạn nứt trước nung.' },
    { title: '4. Tráng Men (Glazing)', time: '01:35', desc: 'Nước men tro trấu tự nhiên phối mực chàm thủ công phủ đều thân phôi.' },
    { title: '5. Đỏ Lửa (Kiln)', time: '02:00', desc: 'Nung củi liên tục 36 giờ ở nhiệt độ 1.280°C tạo mạng men rạn độc bản.' },
    { title: '6. Tác Phẩm (Finished)', time: '02:25', desc: 'Kiểm định âm vang chuông khánh, cấp định danh số và khắc vi mạch NFC.' }
  ];

  const fetchPassportData = async (code: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await lookupPassport(code);
      setPassport(data);
    } catch (err: any) {
      setError(err?.message || 'Không tìm thấy thông tin Hộ chiếu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (passportCode) {
      fetchPassportData(passportCode);
    }
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 font-tahoma text-[13px]">
      {/* 1. Header Tra Cứu Hộ Chiếu Phong Cách Bảo Tàng Số */}
      <div className="bg-[#FDFBF7] p-6 md:p-8 rounded-[12px] border border-[#E5DCCB] shadow-2xs flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#8B1E1E]" />
            <span className="text-[11px] uppercase tracking-wider text-[#8B1E1E] font-bold">
              Hệ Thống Số Hóa Di Sản Văn Hóa &amp; Bảo Chứng Làng Nghề
            </span>
          </div>
          <h1 className="text-[22px] md:text-[24px] font-bold text-[#1A365D] mt-1 leading-tight">
            Hộ Chiếu Di Sản Số (Digital Heritage Passport)
          </h1>
          <p className="text-[12px] text-[#5C5346] mt-1">
            Định danh độc bản vật lý sang số • Chứng nhận nguồn gốc bất biến trên chuỗi khối Blockchain
          </p>
        </div>

        <div className="flex flex-col sm:flex-row w-full md:w-auto items-stretch sm:items-center gap-2">
          {/* Ô nhập mã Hộ chiếu */}
          <div className="relative flex-1 sm:w-60">
            <input
              type="text"
              value={passportCode}
              onChange={(e) => setPassportCode(e.target.value.trim().toUpperCase())}
              placeholder="Mã Passport (VD: VN-BT882194)"
              className="w-full px-4 py-2.5 text-sm border border-heritage-border rounded-xl focus:outline-none focus:ring-2 focus:ring-heritage-indigo text-heritage-indigo font-mono uppercase bg-heritage-surface/40 shadow-inner"
              onKeyDown={(e) => {
                if (e.key === 'Enter') fetchPassportData(passportCode);
              }}
            />
          </div>

          {/* Nút Tra Cứu */}
          <Button 
            variant="heritage" 
            onClick={() => fetchPassportData(passportCode)} 
            className="px-4 py-2.5 text-xs font-bold shadow-sm"
          >
            <QrCode className="w-4 h-4 mr-1.5" />
            Tra Cứu
          </Button>

          {/* Bộ 3 công cụ QR Di Sản Số: Quét Camera, Tải Ảnh, Xuất QR */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setScannerInitialTab('camera');
                setIsScannerModalOpen(true);
              }}
              title="Quét tem mã QR bằng Camera thiết bị"
              className="flex-1 sm:flex-none px-3 py-2.5 bg-heritage-surface hover:bg-stone-200 border border-heritage-border rounded-xl text-xs font-bold text-heritage-indigo flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <Camera className="w-4 h-4 text-heritage-red" />
              <span>Quét QR</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setScannerInitialTab('upload');
                setIsScannerModalOpen(true);
              }}
              title="Tải ảnh QR từ máy tính hoặc dán ảnh clipboard"
              className="flex-1 sm:flex-none px-3 py-2.5 bg-heritage-surface hover:bg-stone-200 border border-heritage-border rounded-xl text-xs font-bold text-heritage-indigo flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <Upload className="w-4 h-4 text-heritage-gold" />
              <span>Tải Ảnh</span>
            </button>

            <button
              type="button"
              onClick={() => setIsExportModalOpen(true)}
              title="Xuất mã QR & Tem bảo chứng di sản số (In/Tải PNG/SVG)"
              className="flex-1 sm:flex-none px-3 py-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-2xs"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Xuất QR</span>
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="text-center py-20 bg-white rounded-3xl border border-heritage-border p-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heritage-red mx-auto"></div>
          <p className="mt-4 text-sm text-heritage-indigo font-bold">Đang đồng bộ dữ liệu sổ cái Blockchain...</p>
          <p className="text-xs text-heritage-subtext mt-1">Truy vấn mã hash định danh trên mạng lưới Di Sản Số</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-8 bg-red-50 border-2 border-red-200 rounded-3xl text-center text-red-700 font-sans space-y-3">
          <AlertTriangle className="w-12 h-12 text-red-500 mx-auto" />
          <h3 className="text-base font-bold">Không tìm thấy Hộ chiếu</h3>
          <p className="text-xs text-red-600 max-w-md mx-auto">{error}</p>
          <div className="pt-2">
            <Button
              variant="heritage"
              size="sm"
              onClick={() => {
                setPassportCode('VN-BT882194');
                fetchPassportData('VN-BT882194');
              }}
            >
              Thử Lại Với Mã Mẫu Bát Tràng (VN-BT882194)
            </Button>
          </div>
        </div>
      )}

      {passport && !loading && (
        <div className="space-y-8 animate-in fade-in duration-300">
          {/* Sub Navigation Bar: Overview vs Anti-Counterfeit Security */}
          <div className="flex items-center justify-between border-b border-heritage-border pb-2">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveSubTab('overview')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeSubTab === 'overview'
                    ? 'bg-heritage-indigo text-white shadow-sm'
                    : 'text-heritage-indigo hover:bg-stone-100'
                }`}
              >
                Hồ Sơ Toàn Cảnh
              </button>
              <button
                onClick={() => setActiveSubTab('security')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  activeSubTab === 'security'
                    ? 'bg-heritage-red text-white shadow-sm'
                    : 'text-heritage-indigo hover:bg-stone-100'
                }`}
                style={activeSubTab === 'security' ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-heritage-gold" />
                <span>Giám Sát An Ninh &amp; Chống Giả</span>
              </button>
            </div>

            {/* Nút Mở 3D Digital Passport Booklet Nổi Bật */}
            <Button
              variant="heritage"
              onClick={() => setIs3DPassportModalOpen(true)}
              className="gap-2 text-xs shadow-md animate-pulse"
            >
              <BookOpen className="w-4 h-4 text-heritage-gold" />
              <span>Mở Quyển Hộ Chiếu 3D</span>
            </Button>
          </div>

          {/* Status Bar */}
          <div className={`p-4 md:p-5 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm ${
            passport.status === 'ACTIVE' 
              ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900' 
              : 'bg-red-50 border-red-300 text-red-900 animate-pulse'
          }`}>
            <div className="flex items-center gap-3.5">
              {passport.status === 'ACTIVE' ? (
                <div className="p-2.5 bg-emerald-600 text-white rounded-2xl shadow-sm">
                  <ShieldCheck className="w-7 h-7" />
                </div>
              ) : (
                <div className="p-2.5 bg-red-600 text-white rounded-2xl shadow-sm">
                  <AlertTriangle className="w-7 h-7" />
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold tracking-wide font-sans text-sm md:text-base">
                    {passport.status === 'ACTIVE' ? 'CHÍNH HÃNG ĐỘC BẢN - ĐÃ XÁC THỰC' : 'CẢNH BÁO QUÉT BẤT THƯỜNG'}
                  </span>
                  <Badge variant={passport.status === 'ACTIVE' ? 'verified' : 'warning'}>
                    Mã số: {passport.passportCode}
                  </Badge>
                </div>
                <p className="text-xs text-gray-600 mt-0.5 font-sans">
                  Tổng lượt quét: <strong className="text-heritage-indigo">{passport.scanCount} lượt</strong> • Mã Serial: <span className="font-mono font-bold text-heritage-red">{passport.serialNumber || passport.passportCode}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center flex-wrap gap-2">
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={() => setIs3DPassportModalOpen(true)}
                className="gap-1.5 text-xs bg-white text-heritage-indigo border-heritage-border hover:bg-stone-50 font-bold shadow-2xs"
              >
                <BookOpen className="w-4 h-4 text-heritage-gold" />
                Hộ Chiếu Số
              </Button>
              <Button 
                variant="heritage" 
                size="sm" 
                onClick={() => setIsCertModalOpen(true)}
                className="gap-1.5 text-xs shadow-md"
              >
                <Award className="w-4 h-4 text-heritage-gold" />
                In Chứng Thư A4
              </Button>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Đã sao chép liên kết vào bộ nhớ tạm!');
                }}
                className="text-xs"
                title="Chia sẻ"
              >
                <Share2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {activeSubTab === 'overview' && (
            <>
              {/* MAIN GRID: TÁC PHẨM & THÔNG TIN NGUỒN GỐC */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* CỘT TRÁI (7 cột): Showcase Tác Phẩm Kính Lúp & Video Ký Sự Chế Tác */}
                <div className="lg:col-span-7 space-y-6">
                  {/* Tác phẩm có kính lúp soi chi tiết men rạn */}
                  <div className="bg-white p-4 rounded-3xl border border-heritage-border shadow-sm">
                    <ArtworkMagnifier
                      mainImage="/images/luc-binh-men-ran-bat-trang.jpg"
                      artworkName={passport.product.name}
                    />
                  </div>

                  {/* 2. Video Tư Liệu Quy Trình Chế Tác: Documentary Player with Chapter Timeline */}
                  <div className="bg-white p-6 rounded-3xl border border-heritage-border shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-heading font-bold text-heritage-indigo flex items-center gap-2">
                        <Video className="w-5 h-5 text-heritage-red" />
                        <span>Ký Sự Quy Trình Chế Tác “Từ Đất Sét Đến Di Sản”</span>
                      </h3>
                      <span className="text-[11px] font-mono text-heritage-subtext">30-90s Documentary</span>
                    </div>

                    <p className="text-xs text-heritage-subtext font-sans">
                      Ghi lại công đoạn chuốt gốm trên bàn xoay và nung liên tục 36 giờ trong lò củi của nghệ nhân.
                    </p>

                    <div className="aspect-video w-full rounded-2xl overflow-hidden bg-black shadow-inner relative group">
                      <iframe
                        className="w-full h-full"
                        src={
                          passport.craftingVideoUrl && !passport.craftingVideoUrl.includes('dQw4w9WgXcQ')
                            ? passport.craftingVideoUrl
                            : VIETNAM_HERITAGE_VIDEOS.BAT_TRANG_POTTERY
                        }
                        title="Video Quy trình chế tác gốm Bát Tràng"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>

                    {/* Chapter Timeline: From Clay to Heritage */}
                    <div className="pt-2 space-y-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-heritage-indigo block">
                        Các Giai Đoạn Chế Tác (Chapter Timeline):
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {videoChapters.map((ch, i) => (
                          <div
                            key={i}
                            onClick={() => setActiveVideoChapter(i)}
                            className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                              activeVideoChapter === i
                                ? 'bg-heritage-surface border-heritage-gold shadow-sm'
                                : 'bg-stone-50 border-gray-100 hover:bg-stone-100'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-heritage-indigo truncate">{ch.title}</span>
                              <span className="text-[9px] font-mono text-heritage-red font-bold">{ch.time}</span>
                            </div>
                            <p className="text-[10px] text-heritage-subtext line-clamp-2 mt-1">{ch.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* CỘT PHẢI (5 cột): Chân Dung Nghệ Nhân, Sổ Cái Blockchain, Chứng Thư */}
                <div className="lg:col-span-5 space-y-6">
                  {/* Thông tin tác phẩm & Nghệ nhân */}
                  <div className="bg-white p-6 rounded-3xl border border-heritage-border shadow-sm space-y-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-heritage-gold">
                      {passport.product?.artisan?.craftVillage?.name || 'Làng Nghề Truyền Thống'}
                    </span>
                    <h2 className="text-xl font-heading font-bold text-heritage-indigo leading-snug">
                      {passport.product?.name || 'Tác Phẩm Di Sản Số'}
                    </h2>
                    
                    <div className="space-y-2.5 text-xs text-gray-600 divide-y divide-gray-100">
                      <div className="flex justify-between py-1">
                        <span className="text-heritage-subtext">Nghệ nhân tạo tác:</span>
                        <span className="font-bold text-heritage-indigo">
                          {passport.product?.artisan?.user?.fullName || 'Nghệ Nhân Làng Nghề'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-heritage-subtext">Danh hiệu công nhận:</span>
                        <span className="font-semibold text-heritage-gold">
                          {passport.product?.artisan?.title || 'Nghệ Nhân Ưu Tú'}
                        </span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-heritage-subtext">Chất liệu tự nhiên:</span>
                        <span>{passport.product?.materialInfo || 'Đất sét cao lanh non, men tro rạn cổ truyền'}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-heritage-subtext">Quy cách kích thước:</span>
                        <span>{passport.product?.dimensions || 'Cao 1m68 x ĐK 48cm'}</span>
                      </div>
                      <div className="flex justify-between py-1">
                        <span className="text-heritage-subtext">Định danh vật lý:</span>
                        <span className="font-mono font-bold text-heritage-red">Tem Decal QR Chống Bóc Giả</span>
                      </div>
                    </div>
                  </div>

                  {/* 3. Chân Dung Nghệ Nhân (Digital Artisan Portrait) */}
                  <div className="bg-white p-6 rounded-3xl border border-heritage-border shadow-sm space-y-4">
                    <div className="flex items-center gap-4">
                      <SmartImage
                        src={VIETNAM_ARTISAN_PORTRAITS.MALE_ELDER_POTTERY}
                        alt={passport.product?.artisan?.user?.fullName || 'Nghệ nhân Bát Tràng'}
                        category="ARTISAN"
                        className="w-16 h-16 rounded-2xl object-cover border-2 border-heritage-gold shadow-md"
                      />
                      <div>
                        <h3 className="text-sm font-heading font-bold text-heritage-indigo">
                          {passport.product?.artisan?.user?.fullName || 'Bùi Hoài Nam'}
                        </h3>
                        <p className="text-xs text-heritage-gold font-bold">
                          {passport.product?.artisan?.title || 'Nghệ Nhân Nhân Dân'}
                        </p>
                        <span className="text-[11px] text-heritage-subtext">45 năm tuổi nghề tại Bát Tràng</span>
                      </div>
                    </div>

                    <div className="p-4 bg-heritage-surface rounded-2xl border-l-4 border-heritage-red italic text-heritage-indigo text-xs font-serif leading-relaxed">
                      "{passport.artisanStoryQuote || 'Mỗi nếp rạn trên thân bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ.'}"
                    </div>

                    <p className="text-xs text-heritage-subtext leading-relaxed font-sans">
                      {passport.product?.artisan?.bio || 'Nghệ nhân có nhiều năm cống hiến gìn giữ tinh hoa di sản làng nghề, phục dựng thành công kỹ thuật men rạn cổ truyền.'}
                    </p>

                    {/* Audio Phỏng Vấn Với Waveform */}
                    <div className="p-3 bg-heritage-paper rounded-2xl border border-heritage-border flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                          className="w-9 h-9 rounded-full bg-heritage-red text-white flex items-center justify-center shadow"
                          style={{ backgroundColor: '#8B1E1E' }}
                        >
                          {isPlayingAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-heritage-gold" />}
                        </button>
                        <div>
                          <span className="text-xs font-bold text-heritage-indigo block">Phỏng vấn giọng nói</span>
                          <span className="text-[10px] text-heritage-subtext">Triết lý nung gốm (1:45)</span>
                        </div>
                      </div>

                      <div className="flex items-end gap-1 h-6">
                        {[10, 18, 6, 20, 12, 22, 8, 16].map((h, i) => (
                          <div
                            key={i}
                            className={`w-1 rounded-full bg-heritage-gold ${isPlayingAudio ? 'animate-wave-bar' : ''}`}
                            style={{ height: isPlayingAudio ? undefined : `${h}px` }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* 4. Thẻ Chứng Thư Blockchain (Digital Certificate of Authenticity) */}
                  <div className="p-6 rounded-3xl bg-heritage-indigo text-white border-2 border-heritage-gold shadow-lg space-y-3">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3">
                      <div>
                        <span className="text-[10px] uppercase tracking-widest text-heritage-gold font-bold">
                          Bảo Chứng Sổ Cái
                        </span>
                        <h4 className="font-heading font-bold text-sm text-white">Chứng Thư Di Sản On-chain</h4>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-400/30">
                        IMMUTABLE
                      </span>
                    </div>

                    <div className="space-y-2 text-xs font-mono">
                      <div>
                        <span className="text-white/60 block text-[10px]">MÃ GIAO DỊCH TX HASH</span>
                        <span className="text-heritage-gold truncate block text-[11px]">{passport.blockchainTxHash}</span>
                      </div>
                      <div>
                        <span className="text-white/60 block text-[10px]">VERIFICATION HASH (SHA-256)</span>
                        <span className="text-emerald-300 truncate block text-[11px]">{passport.verificationHash}</span>
                      </div>
                    </div>

                    <div className="pt-2 flex items-center justify-between">
                      <Button
                        variant="heritage"
                        size="sm"
                        onClick={() => setIsCertModalOpen(true)}
                        className="text-xs"
                      >
                        <Award className="w-3.5 h-3.5 mr-1 text-heritage-gold" />
                        In Chứng Thư
                      </Button>
                      <a
                        href={passport.blockchainTxHash?.startsWith('0x') ? `https://amoy.polygonscan.com/tx/${passport.blockchainTxHash}` : 'https://amoy.polygonscan.com'}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-white/80 hover:text-[#F3D279] flex items-center gap-1 font-bold transition-colors"
                      >
                        <span>PolygonScan</span>
                        <ExternalLink className="w-3 h-3 text-[#F3D279]" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. Provenance Timeline: Workshop -> Inspection -> Certification -> Warehouse -> Shipping -> Customer */}
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-heritage-border shadow-sm space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-gray-100 gap-2">
                  <div>
                    <h3 className="text-lg font-heading font-bold text-heritage-indigo flex items-center gap-2">
                      <History className="w-5 h-5 text-heritage-red" />
                      Hành Trình Lịch Sử Tác Phẩm (Provenance Timeline)
                    </h3>
                    <p className="text-xs text-heritage-subtext mt-0.5">
                      Minh bạch 100% từ bàn xoay nghệ nhân qua 6 giai đoạn kiểm định đến người sưu tầm
                    </p>
                  </div>
                  <span className="text-xs text-emerald-800 font-bold bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    ✓ 6/6 Mốc Được Xác Thực
                  </span>
                </div>

                <div className="relative pl-6 space-y-8 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-heritage-indigo/20">
                  <div className="relative">
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-heritage-red border-2 border-white shadow"></div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-heritage-indigo">Giai đoạn 1: Xưởng Tạo Tác (Workshop)</h4>
                      <span className="text-[10px] text-heritage-subtext font-mono">05/2026</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Khai thác đất sét non Cao Lanh, lọc lắng qua 4 bể truyền thống tại Bát Tràng và ủ dẻo tự nhiên trong 90 ngày.
                    </p>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-heritage-red border-2 border-white shadow"></div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-heritage-indigo">Giai đoạn 2: Tạo Dáng &amp; Vẽ Men (Crafting)</h4>
                      <span className="text-[10px] text-heritage-subtext font-mono">07/2026</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Nghệ nhân trực tiếp chuốt phôi trên bàn xoay và phóng bút vẽ tích Cá Chép Vượt Vũ Môn bằng men tro cổ.
                    </p>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-orange-500 border-2 border-white shadow"></div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-heritage-indigo flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-orange-500" />
                        Giai đoạn 3: Đỏ Lửa Nung Lò Củi (Kiln Firing)
                      </h4>
                      <span className="text-[10px] text-heritage-subtext font-mono">09/2026</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Nung củi liên tục 36 giờ ở nhiệt độ 1.280°C tạo nên mạng lưới nứt rạn men tự nhiên, tiếng gõ vang như chuông.
                    </p>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-emerald-600 border-2 border-white shadow"></div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-emerald-800">Giai đoạn 4: Kiểm Định &amp; Cấp Hộ Chiếu (Certification)</h4>
                      <span className="text-[10px] text-heritage-subtext font-mono">20/09/2026</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Hội đồng thẩm định làng nghề kiểm tra âm sắc, phát hành mã băm SHA-256 lên blockchain và gắn tem chống giả.
                    </p>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-heritage-indigo border-2 border-white shadow"></div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-heritage-indigo">Giai đoạn 5: Nhập Kho Lưu Trữ (Warehouse &amp; Logistics)</h4>
                      <span className="text-[10px] text-heritage-subtext font-mono">22/09/2026</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Bảo quản kiểm soát nhiệt ẩm tại Kho Di Sản 360 trước khi chuyển giao an toàn cho chủ sở hữu.
                    </p>
                  </div>

                  <div className="relative">
                    <div className="absolute -left-[27px] top-1 w-3.5 h-3.5 rounded-full bg-heritage-gold border-2 border-white shadow"></div>
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-heritage-gold">Giai đoạn 6: Bàn Giao Chủ Nhân (Customer Delivery)</h4>
                      <span className="text-[10px] text-heritage-subtext font-mono">Hiện tại</span>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">
                      Quét kích hoạt tem QR Decal độc bản và cấp quyền quản lý tác phẩm cho chủ sở hữu.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* SubTab: Security / Anti-Counterfeit */}
          {activeSubTab === 'security' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-heritage-border shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-heritage-red text-white flex items-center justify-center">
                    <ShieldCheck className="w-6 h-6 text-heritage-gold" />
                  </div>
                  <div>
                    <h3 className="text-lg font-heading font-bold text-heritage-indigo">
                      Trung Tâm Giám Sát Chống Hàng Giả (Anti-Counterfeit Center)
                    </h3>
                    <p className="text-xs text-heritage-subtext">
                      Giám sát định vị địa lý và cảnh báo bất thường khi quét tem QR vật lý
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-border">
                    <span className="text-[11px] text-heritage-subtext block">Trạng thái bảo chứng</span>
                    <strong className="text-sm text-emerald-800 flex items-center gap-1 mt-0.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      {passport.status === 'ACTIVE' ? 'XÁC THỰC AN TOÀN' : 'CÓ DẤU HIỆU BẤT THƯỜNG'}
                    </strong>
                  </div>

                  <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-border">
                    <span className="text-[11px] text-heritage-subtext block">Chủ sở hữu kích hoạt đầu</span>
                    <strong className="text-sm text-heritage-indigo block mt-0.5">
                      {passport.ownerName || 'Bảo tàng Di sản Việt Nam'}
                    </strong>
                  </div>

                  <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-border">
                    <span className="text-[11px] text-heritage-subtext block">Tổng lượt quét kiểm tra</span>
                    <strong className="text-sm text-heritage-red font-mono block mt-0.5">
                      {passport.scanCount} lượt quét
                    </strong>
                  </div>
                </div>
              </div>

              {/* 6. Hệ Thống Giám Sát Quét Mã Chống Hàng Giả */}
              <AntiCounterfeitTester
                passportCode={passport.passportCode}
                currentStatus={passport.status}
                scanCount={passport.scanCount}
                onScanCompleted={() => fetchPassportData(passport.passportCode)}
              />
            </div>
          )}

          {/* Modal Giấy Chứng Nhận A4 In Ấn */}
          <CertificateModal
            isOpen={isCertModalOpen}
            onClose={() => setIsCertModalOpen(false)}
            passport={passport}
          />

          {/* Modal 3D Digital Passport Booklet Độc Quyền */}
          <DigitalPassport3DModal
            isOpen={is3DPassportModalOpen}
            onClose={() => setIs3DPassportModalOpen(false)}
            passport={passport}
            onViewCertModal={() => {
              setIs3DPassportModalOpen(false);
              setIsCertModalOpen(true);
            }}
          />
        </div>
      )}

      {/* Modal Quét Mã QR (Camera trực tiếp & Tải ảnh) */}
      <QrScannerModal
        isOpen={isScannerModalOpen}
        onClose={() => setIsScannerModalOpen(false)}
        initialTab={scannerInitialTab}
        onScanSuccess={(scannedCode) => {
          setPassportCode(scannedCode);
          fetchPassportData(scannedCode);
        }}
      />

      {/* Modal Xuất Mã QR & Tem Di Sản Số */}
      <QrExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        passportCode={passportCode || 'VN-BT882194'}
        passport={passport}
      />
    </div>
  );
};
