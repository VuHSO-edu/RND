import React, { useState, useRef } from 'react';
import { 
  ShieldCheck, AlertTriangle, QrCode, Award, Share2, 
  ExternalLink, X, ChevronRight, ChevronLeft, 
  Volume2, VolumeX, CheckCircle2, Box, Calendar, MapPin,
  Fingerprint, FileCheck, Eye, Layers, Clock, Lock, Landmark
} from 'lucide-react';
import { HeritagePassport } from '../../services/heritageApi';
import { Button } from '../ui/Button';
import { HERITAGE_IMAGE_PATH } from '../../constants/imageRegistry';

interface DigitalPassport3DModalProps {
  passport: HeritagePassport;
  isOpen: boolean;
  onClose: () => void;
  onViewCertModal?: () => void;
}

export const DigitalPassport3DModal: React.FC<DigitalPassport3DModalProps> = ({
  passport,
  isOpen,
  onClose,
  onViewCertModal
}) => {
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [tilt, setTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const cardRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({ x: -y * 8, y: x * 8 });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  };

  const pages = [
    { title: 'Tác Phẩm', id: 'product' },
    { title: 'Nghệ Nhân', id: 'artisan' },
    { title: 'Xuất Xứ (Provenance)', id: 'provenance' },
    { title: 'Chứng Thư Blockchain', id: 'certificate' },
    { title: 'Quyền Sở Hữu & An Ninh', id: 'security' },
  ];

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-4xl bg-heritage-paper rounded-3xl border border-heritage-gold/50 shadow-2xl overflow-hidden flex flex-col my-auto transition-all"
        style={{
          boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 40px rgba(197, 154, 63, 0.25)'
        }}
      >
        {/* Header Bar with Official Gold Seal */}
        <div className="bg-[#1A365D] text-white px-6 h-14 flex items-center justify-between border-b border-[#B7791F]/40">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#8B1E1E] border border-[#B7791F] flex items-center justify-center shadow-inner">
              <ShieldCheck className="w-5 h-5 text-[#B7791F]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-sm tracking-wide text-[#B7791F]">
                  BHTT | HỘ CHIẾU DI SẢN SỐ • DIGITAL PASSPORT
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#153e35] text-emerald-300 border border-[#2C7A7B]/50">
                  VERIFIED ON-CHAIN
                </span>
              </div>
              <p className="text-[11px] text-white/70 font-mono">
                Mã định danh: <strong className="text-white">{passport.passportCode}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                navigator.clipboard.writeText(window.location.href);
                alert('Đã sao chép liên kết Hộ chiếu vào bộ nhớ tạm.');
              }}
              title="Chia sẻ hộ chiếu"
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-2 text-white/80 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
              title="Đóng (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Page Selector Tabs */}
        <div className="bg-heritage-surface border-b border-heritage-border px-6 py-2.5 flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {pages.map((p, idx) => (
              <button
                key={p.id}
                onClick={() => setCurrentPage(idx)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  currentPage === idx
                    ? 'bg-heritage-red text-white shadow-sm'
                    : 'text-heritage-indigo hover:bg-white/80'
                }`}
                style={currentPage === idx ? { backgroundColor: '#8B1E1E', color: '#FFFFFF' } : undefined}
              >
                <span>{idx + 1}.</span>
                <span>{p.title}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              disabled={currentPage === 0}
              onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
              className="p-1.5 rounded-lg border border-heritage-border bg-white text-heritage-indigo disabled:opacity-30 hover:bg-stone-50"
              title="Trang trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-heritage-subtext px-1">
              {currentPage + 1} / {pages.length}
            </span>
            <button
              disabled={currentPage === pages.length - 1}
              onClick={() => setCurrentPage((prev) => Math.min(pages.length - 1, prev + 1))}
              className="p-1.5 rounded-lg border border-heritage-border bg-white text-heritage-indigo disabled:opacity-30 hover:bg-stone-50"
              title="Trang tiếp theo"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body Pages Container */}
        <div className="p-6 md:p-8 min-h-[460px] flex flex-col justify-between">
          {/* TRANG 1: TÁC PHẨM */}
          {currentPage === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center animate-in fade-in duration-300">
              {/* Bên trái: Thẻ 3D Passport Card bìa da có góc nghiêng Perspective */}
              <div 
                className="md:col-span-5 perspective-1000 flex items-center justify-center"
                onMouseMove={handleMouseMove}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={handleMouseLeave}
              >
                <div
                  ref={cardRef}
                  className="w-full max-w-[280px] h-[380px] rounded-2xl p-6 text-white flex flex-col justify-between transition-transform duration-200 preserve-3d gold-sheen-glow shadow-2xl relative border-2 border-heritage-gold/60"
                  style={{
                    background: 'linear-gradient(145deg, #1C2D37 0%, #293E4C 45%, #15222A 100%)',
                    transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale(${isHovered ? 1.03 : 1})`,
                    boxShadow: '0 20px 35px -10px rgba(0, 0, 0, 0.6), inset 0 0 20px rgba(197, 154, 63, 0.2)'
                  }}
                >
                  {/* Dấu Triện Son Bảo Chứng Di Sản */}
                  <div className="text-center space-y-1">
                    <div className="text-[9px] uppercase tracking-[0.25em] text-[#B7791F] font-bold">
                      CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
                    </div>
                    {/* Dấu Mộc Số Triện Đỏ Son */}
                    <div className="w-14 h-14 mx-auto my-2 rounded-lg border-2 border-[#B7791F] flex flex-col items-center justify-center bg-[#8B1E1E] text-white shadow-md rotate-[-2deg]">
                      <Landmark className="w-5 h-5 text-[#B7791F]" />
                      <span className="text-[7px] font-bold tracking-tighter uppercase font-heading text-white mt-0.5">
                        TRIỆN BẢO CHỨNG
                      </span>
                    </div>
                    <h3 className="font-heading font-bold text-sm tracking-widest text-white uppercase">
                      HỘ CHIẾU DI SẢN SỐ
                    </h3>
                    <p className="text-[8px] text-white/70 uppercase tracking-widest">
                      Digital Heritage Passport
                    </p>
                  </div>

                  {/* Ảnh thu nhỏ tác phẩm */}
                  <div className="my-auto w-full aspect-[4/3] rounded-xl overflow-hidden border border-heritage-gold/40 shadow-inner bg-black">
                    <img 
                      src={passport.product?.imageUrl || '/images/luc-binh-men-ran-bat-trang.jpg'} 
                      alt={passport.product?.name}
                      className="w-full h-full object-cover" 
                    />
                  </div>

                  {/* Chân trang thẻ Passport */}
                  <div className="border-t border-heritage-gold/40 pt-2 flex items-center justify-between text-[10px] font-mono">
                    <div>
                      <span className="text-white/60 block text-[8px]">MÃ SỐ BẤT BIẾN</span>
                      <strong className="text-heritage-gold">{passport.passportCode}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-white/60 block text-[8px]">NGÀY ĐĂNG BẠ</span>
                      <strong className="text-white">2026</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bên phải: Thông số chi tiết tác phẩm */}
              <div className="md:col-span-7 space-y-4">
                <div className="space-y-1">
                  <span className="text-xs uppercase tracking-widest font-bold text-heritage-red">
                    {passport.product.artisan?.craftVillage?.name || 'Làng Nghề Truyền Thống'} • {passport.product.artisan?.craftVillage?.province || 'Hà Nội'}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-heading font-bold text-heritage-indigo">
                    {passport.product.name}
                  </h2>
                  <p className="text-xs text-heritage-subtext leading-relaxed">
                    {passport.product.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-[11px] text-heritage-subtext block font-semibold">Chất liệu tự nhiên</span>
                    <strong className="text-xs text-heritage-indigo font-bold">{passport.product.materialInfo || 'Đất sét cao lanh, men tro rạn'}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-[11px] text-heritage-subtext block font-semibold">Quy cách tạo tác</span>
                    <strong className="text-xs text-heritage-indigo font-bold">{passport.product.dimensions || 'Cao 1m68 x ĐK 48cm'}</strong>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-[11px] text-heritage-subtext block font-semibold">Nghệ nhân thực hiện</span>
                    <strong className="text-xs text-heritage-indigo font-bold">
                      {passport.product.artisan?.user?.fullName} ({passport.product.artisan?.title || 'Nghệ Nhân Ưu Tú'})
                    </strong>
                  </div>
                  <div className="p-3 rounded-xl bg-heritage-surface border border-heritage-border">
                    <span className="text-[11px] text-heritage-subtext block font-semibold">Định danh vật lý</span>
                    <strong className="text-xs font-mono text-heritage-red font-bold">
                      {passport.isClaimed ? 'Đã kích hoạt chủ sở hữu' : 'Nguyên vẹn từ xưởng nghệ nhân'}
                    </strong>
                  </div>
                </div>

                <div className="pt-2 flex items-center gap-3">
                  <Button 
                    variant="heritage" 
                    size="sm"
                    onClick={() => setCurrentPage(3)}
                    className="shadow-sm"
                  >
                    <Award className="w-4 h-4 mr-1.5 text-heritage-gold" />
                    Xem Chứng Thư Bảo Chứng
                  </Button>
                  <Button 
                    variant="secondary" 
                    size="sm"
                    onClick={() => setCurrentPage(1)}
                  >
                    Tìm Hiểu Nghệ Nhân
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* TRANG 2: NGHỆ NHÂN & AUDIO PHỎNG VẤN */}
          {currentPage === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center animate-in fade-in duration-300">
              <div className="md:col-span-5 flex flex-col items-center">
                <div className="relative w-64 h-80 rounded-2xl overflow-hidden border-2 border-heritage-gold shadow-xl">
                  <img
                    src={HERITAGE_IMAGE_PATH.ARTISAN_PORTRAIT_EMPTY_STATE}
                    alt={passport.product.artisan?.user?.fullName}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4 text-white">
                    <span className="text-[10px] tracking-wider uppercase text-heritage-gold font-bold">
                      {passport.product.artisan?.title || 'Nghệ Nhân Ưu Tú'}
                    </span>
                    <h3 className="font-heading font-bold text-lg text-white">
                      {passport.product.artisan?.user?.fullName || 'Bùi Hoài Nam'}
                    </h3>
                    <p className="text-[11px] text-white/80">
                      Hơn 45 năm gìn giữ dòng men rạn Bát Tràng
                    </p>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div className="p-4 rounded-2xl bg-heritage-surface border border-heritage-border relative">
                  <span className="text-3xl font-serif text-heritage-gold/40 absolute top-2 left-3">“</span>
                  <p className="text-sm font-serif italic text-heritage-indigo leading-relaxed pl-6 pt-1">
                    {passport.artisanStoryQuote || 'Mỗi nếp rạn trên thân bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ Bát Tràng.'}
                  </p>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-heritage-red">
                    Tiểu Sử &amp; Triết Lý Nghệ Thuật
                  </h4>
                  <p className="text-xs text-heritage-subtext leading-relaxed">
                    {passport.product.artisan?.bio || 'Kế thừa 4 đời truyền thống gốm men rạn tại làng cổ Bát Tràng, nghệ nhân đã phục dựng thành công các dòng men lam và men tro cổ triều Lê - Nguyễn, gìn giữ tinh hoa văn hóa Việt Nam.'}
                  </p>
                </div>

                {/* Audio phỏng vấn nghệ nhân với Waveform động */}
                <div className="p-4 rounded-2xl bg-white border border-heritage-border shadow-sm flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                      className="w-12 h-12 rounded-full bg-heritage-red text-white flex items-center justify-center hover:scale-105 transition-transform shadow-md"
                      style={{ backgroundColor: '#8B1E1E' }}
                    >
                      {isPlayingAudio ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5 text-heritage-gold" />}
                    </button>
                    <div>
                      <span className="text-xs font-bold text-heritage-indigo block">
                        Ký Sự Giọng Nói: Tâm Hồn Của Men Rạn
                      </span>
                      <span className="text-[10px] text-heritage-subtext">
                        Nghệ nhân chia sẻ về kỹ thuật canh củi lò nung 36 giờ (1:45)
                      </span>
                    </div>
                  </div>

                  {/* Animated Waveform Bars */}
                  <div className="flex items-end gap-1 h-8">
                    {[12, 20, 8, 24, 16, 28, 10, 22, 14, 26, 18, 10].map((h, i) => (
                      <div
                        key={i}
                        className={`w-1 rounded-full bg-heritage-gold transition-all duration-300 ${
                          isPlayingAudio ? 'animate-wave-bar' : ''
                        }`}
                        style={{
                          height: isPlayingAudio ? undefined : `${h}px`,
                          animationDelay: `${i * 0.1}s`
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TRANG 3: XUẤT XỨ (PROVENANCE TIMELINE 6 GIAI ĐOẠN) */}
          {currentPage === 2 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="text-center max-w-xl mx-auto space-y-1">
                <span className="text-xs uppercase tracking-widest text-heritage-red font-bold">Chuỗi Cung Ứng Minh Bạch</span>
                <h3 className="text-xl font-heading font-bold text-heritage-indigo">
                  Dòng Thời Gian Nguồn Gốc (Provenance Timeline)
                </h3>
                <p className="text-xs text-heritage-subtext">
                  Ghi nhận bất biến từng công đoạn từ xưởng nghệ nhân đến tay người sưu tầm.
                </p>
              </div>

              <div className="relative max-w-3xl mx-auto pl-6 sm:pl-0 sm:grid sm:grid-cols-6 gap-2">
                {[
                  { title: 'Xưởng Tạo Tác', location: 'Bát Tràng', time: '12/03/2026', actor: 'Nghệ nhân Nam', icon: Box, status: 'DONE' },
                  { title: 'Kiểm Định Di Sản', location: 'Hội đồng Làng', time: '18/03/2026', actor: 'Chủ nhiệm làng', icon: FileCheck, status: 'DONE' },
                  { title: 'Cấp Hộ Chiếu', location: 'Hệ thống BHTT', time: '20/03/2026', actor: 'On-chain Ledger', icon: Award, status: 'DONE' },
                  { title: 'Nhập Kho Bảo Quản', location: 'Hà Nội Hub', time: '22/03/2026', actor: 'Kho Di Sản 360', icon: Layers, status: 'DONE' },
                  { title: 'Vận Chuyển Đặc Biệt', location: 'Toàn quốc', time: '25/03/2026', actor: 'Đơn vị bảo an', icon: Clock, status: 'ACTIVE' },
                  { title: 'Bàn Giao Chủ Nhân', location: 'Du khách', time: 'Đang chờ', actor: 'Chủ sở hữu', icon: Lock, status: 'PENDING' },
                ].map((node, i) => (
                  <div key={i} className="flex flex-col items-center text-center p-3 rounded-2xl bg-heritage-surface border border-heritage-border relative">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 shadow-sm ${
                      node.status === 'DONE' ? 'bg-[#2C7A7B] text-white' : node.status === 'ACTIVE' ? 'bg-[#8B1E1E] text-white' : 'bg-stone-300 text-stone-600'
                    }`}>
                      <node.icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-bold text-heritage-indigo">{node.title}</span>
                    <span className="text-[9px] text-heritage-red font-semibold">{node.location}</span>
                    <span className="text-[9px] text-heritage-subtext font-mono mt-1">{node.time}</span>
                    <span className="text-[9px] text-gray-500">{node.actor}</span>
                  </div>
                ))}
              </div>

              <div className="text-center pt-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-emerald-50 text-emerald-800 border border-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Toàn bộ 6 giai đoạn đều được băm Merkle Root bất biến lên Blockchain
                </span>
              </div>
            </div>
          )}

          {/* TRANG 4: CHỨNG THƯ BLOCKCHAIN */}
          {currentPage === 3 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="p-6 rounded-3xl bg-gradient-to-br from-[#1C2D37] via-[#233845] to-[#16242C] text-white border-2 border-heritage-gold shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <span className="text-xs uppercase tracking-widest text-heritage-gold font-bold">
                      Chứng Thư Bảo Chứng Di Sản Số • Blockchain Certificate
                    </span>
                    <h3 className="text-lg font-heading font-bold text-white mt-0.5">
                      Bảo Chứng Tính Bất Biến &amp; Độc Bản Trên Sổ Cái
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#2C7A7B]/20 text-[#2C7A7B] border border-[#2C7A7B]/40 text-xs font-mono font-bold flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#2C7A7B]" />
                      IMMUTABLE RECORD
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] text-white/60 uppercase">Transaction Hash (Giao Dịch Gốc)</span>
                    <p className="text-heritage-gold truncate">{passport.blockchainTxHash}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] text-white/60 uppercase">Verification Hash (SHA-256)</span>
                    <p className="text-emerald-300 truncate">{passport.verificationHash}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] text-white/60 uppercase">Smart Contract Address</span>
                    <p className="text-white/80 truncate">{passport.smartContractAddress}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-black/40 border border-white/10 space-y-1">
                    <span className="text-[10px] text-white/60 uppercase">Token ID / Batch Root</span>
                    <p className="text-white/80 truncate">#{passport.blockchainTokenId || '882194'} (Batch BTR-2026-01)</p>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
                  <span className="text-white/70">
                    Được xác nhận bởi 12 Node mạng lưới Di Sản Quốc Gia.
                  </span>
                  <div className="flex gap-2">
                    {onViewCertModal && (
                      <Button
                        variant="heritage"
                        size="sm"
                        onClick={onViewCertModal}
                        className="text-xs shadow-md"
                      >
                        <Award className="w-4 h-4 mr-1 text-heritage-gold" />
                        In Bằng Chứng Thư A4
                      </Button>
                    )}
                    <a
                      href={`https://etherscan.io/tx/${passport.blockchainTxHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold inline-flex items-center gap-1.5 transition-colors border border-white/15"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Xem Khối Ledger</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TRANG 5: QUYỀN SỞ HỮU & AN NINH (ANTI-COUNTERFEIT) */}
          {currentPage === 4 && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Cột 1: Thông tin chủ sở hữu */}
                <div className="p-6 rounded-2xl bg-heritage-surface border border-heritage-border space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-heritage-red text-white flex items-center justify-center font-bold">
                      <Fingerprint className="w-5 h-5 text-heritage-gold" />
                    </div>
                    <div>
                      <h4 className="font-heading font-bold text-sm text-heritage-indigo">
                        Hồ Sơ Sở Hữu Hiện Tại
                      </h4>
                      <span className="text-[10px] text-heritage-subtext font-mono">
                        Ownership Certificate
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div className="flex justify-between py-1.5 border-b border-heritage-border">
                      <span className="text-heritage-subtext">Chủ nhân đầu tiên:</span>
                      <strong className="text-heritage-indigo">{passport.ownerName || 'Bảo tàng Di sản Việt Nam'}</strong>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-heritage-border">
                      <span className="text-heritage-subtext">Kích hoạt lần đầu:</span>
                      <strong className="text-heritage-indigo font-mono">12/03/2026 (Hà Nội)</strong>
                    </div>
                    <div className="flex justify-between py-1.5 border-b border-heritage-border">
                      <span className="text-heritage-subtext">Tổng lượt quét QR:</span>
                      <strong className="text-heritage-red font-mono font-bold">{passport.scanCount || 142} lần</strong>
                    </div>
                    <div className="flex justify-between py-1.5">
                      <span className="text-heritage-subtext">Tình trạng con tem:</span>
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Nguyên vẹn, chưa nhân bản
                      </span>
                    </div>
                  </div>
                </div>

                {/* Cột 2: Lịch sử quét & Cảnh báo bất thường */}
                <div className="p-6 rounded-2xl bg-white border border-heritage-border shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-heading font-bold text-sm text-heritage-indigo">
                      Lịch Sử Quét Định Danh (Scan History)
                    </h4>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                      AN TOÀN
                    </span>
                  </div>

                  <div className="space-y-3">
                    {[
                      { city: 'Hà Nội', time: '12/03/2026 09:15', note: 'Kích hoạt tem tại xưởng Bát Tràng' },
                      { city: 'Đà Nẵng', time: '18/03/2026 14:30', note: 'Quét kiểm tra tại triển lãm di sản' },
                      { city: 'TP. Hồ Chí Minh', time: '22/03/2026 16:45', note: 'Quét xác thực bởi nhà sưu tập' }
                    ].map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3 p-2.5 rounded-xl bg-heritage-surface/60 border border-heritage-border text-xs">
                        <MapPin className="w-4 h-4 text-heritage-red mt-0.5 shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <strong className="text-heritage-indigo">{item.city}</strong>
                            <span className="text-[10px] font-mono text-heritage-subtext">{item.time}</span>
                          </div>
                          <p className="text-[11px] text-gray-500 mt-0.5">{item.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <p className="text-[11px] text-gray-500 italic">
                    * Thuật toán AI giám sát bất thường tự động kích hoạt cảnh báo nếu phát hiện quét từ hai vị trí cách xa trên 100km trong 5 phút.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <div className="bg-[#F0EBE1] border-t border-[#E5DCCB] px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#2C7A7B]" />
            <span className="text-[#1A365D] font-bold">BẢO CHỨNG DI SẢN QUỐC GIA VIỆT NAM</span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onClose}
              className="text-xs"
            >
              THOÁT
            </Button>
            {currentPage < pages.length - 1 ? (
              <Button
                variant="heritage"
                size="sm"
                onClick={() => setCurrentPage((prev) => Math.min(pages.length - 1, prev + 1))}
                className="text-xs shadow-sm"
              >
                <span>Trang Tiếp Theo</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            ) : (
              <Button
                variant="heritage"
                size="sm"
                onClick={onClose}
                className="text-xs shadow-sm"
              >
                Hoàn Tất Xem Hộ Chiếu
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
