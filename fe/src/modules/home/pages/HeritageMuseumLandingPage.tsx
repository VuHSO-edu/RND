import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, Compass, ShoppingBag, ArrowRight, ShieldCheck, 
  Award, QrCode, Play, Volume2, VolumeX, Eye, Heart, MapPin, 
  ChevronRight, Users, Box, Hammer, HeartHandshake, CheckCircle2
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { ModelViewer3D } from '../../../components/3d/ModelViewer3D';

export const HeritageMuseumLandingPage: React.FC = () => {
  const navigate = useNavigate();

  const onNavigateTab = (tab: string) => {
    switch (tab) {
      case 'catalog': navigate('/shop'); break;
      case 'map': navigate('/heritage-map'); break;
      case 'community': navigate('/community'); break;
    }
  };

  const onOpenPassport = (code: string) => {
    navigate(`/passport/${code}`);
  };

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [activeStoryRegion, setActiveStoryRegion] = useState<number>(0);

  const craftRegions = [
    {
      title: 'Gốm Sứ Men Rạn Thăng Long',
      village: 'Làng Gốm Bát Tràng',
      century: 'Thế kỷ X',
      desc: 'Nét rạn tam hợp trầm mặc nung củi liên tục 36 giờ tạo nên tiếng chuông vang khánh của đất trời Tràng An.',
      image: 'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80',
      tag: '🏺 Tinh hoa gốm men cổ',
      passportCode: 'VN-BT882194'
    },
    {
      title: 'Lụa Tơ Tằm Hà Đông',
      village: 'Làng Lụa Vạn Phúc',
      century: 'Hơn 1.000 năm',
      desc: 'Sợi tơ vàng óng ánh dệt từ kén tằm phù sa bãi bồi sông Đáy, hoa văn vân mây mộc mạc và mềm mượt như dòng nước.',
      image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80',
      tag: '🧣 Lụa tơ cung tiến',
      passportCode: 'VN-VP102834'
    },
    {
      title: 'Gỗ Mỹ Nghệ Trầm Cung Đình',
      village: 'Làng Nghề Đồng Kỵ',
      century: 'Thế kỷ XI',
      desc: 'Nghệ thuật đục chạm tứ linh và cẩn ốc xà cừ bảy màu tinh xảo qua bàn tay điêu luyện của các nghệ nhân mộc truyền thống.',
      image: 'https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=800&q=80',
      tag: '🪵 Mộc điêu khắc hoàng gia',
      passportCode: 'VN-DK392019'
    },
    {
      title: 'Kim Hoàn & Đúc Đồng Ngũ Xã',
      village: 'Làng Đúc Đồng Ngũ Xã',
      century: 'Thế kỷ XVII',
      desc: 'Kỹ nghệ rót đồng liền khối không rỗ tổ ong, ánh kim cổ kính biểu trưng cho tinh hoa nghệ thuật đúc chuông đỉnh kinh kỳ.',
      image: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80',
      tag: '🪙 Tinh hoa đúc đồng',
      passportCode: 'VN-NX492810'
    }
  ];

  const featuredArtisans = [
    {
      name: 'Nghệ Nhân Bùi Hoài Nam',
      title: 'Nghệ Nhân Nhân Dân',
      village: 'Làng Gốm Bát Tràng (Hà Nội)',
      experience: '45 năm kinh nghiệm',
      quote: 'Mỗi nếp rạn trên thân bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ.',
      image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=600&q=80',
      specialty: 'Phục dựng men rạn triều Lê'
    },
    {
      name: 'Nghệ Nhân Đỗ Thị Kim',
      title: 'Nghệ Nhân Ưu Tú',
      village: 'Làng Lụa Vạn Phúc (Hà Đông)',
      experience: '38 năm kinh nghiệm',
      quote: 'Tiếng thoi đưa lách cách đêm ngày là nhịp đập của tổ nghề truyền qua mười thế hệ gìn giữ.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80',
      specialty: 'Dệt lụa tơ tằm cổ truyền'
    },
    {
      name: 'Nghệ Nhân Nguyễn Văn Thao',
      title: 'Nghệ Nhân Làng Nghề',
      village: 'Làng Đúc Đồng Ngũ Xã (Hà Nội)',
      experience: '32 năm kinh nghiệm',
      quote: 'Kim loại nóng chảy chỉ hóa thành di sản khi người thợ đặt vào đó cả sự nhẫn nại và tâm thành.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
      specialty: 'Đúc tượng đồng nguyên khối'
    }
  ];

  const craftingSteps = [
    { step: '01', title: 'Đất Sét Cao Lanh', desc: 'Chọn lọc đất sét non bãi bồi, lọc lắng qua 4 bể truyền thống trong 90 ngày.' },
    { step: '02', title: 'Bàn Xoay Chuốt Dáng', desc: 'Đôi bàn tay nghệ nhân vuốt tròn từng đường lượn tạo hình hài thanh thoát.' },
    { step: '03', title: 'Phơi Sấy Bóng Râm', desc: 'Phơi khô chậm rãi trong gió làng quê, giúp phôi mộc không bị nứt vỡ.' },
    { step: '04', title: 'Chấm Men Tro Rạn', desc: 'Nước men tro trấu tự nhiên phủ đều lên bề mặt phôi đất thô mộc.' },
    { step: '05', title: 'Lò Nung Củi 36 Giờ', desc: 'Đỏ lửa liên tục ở 1.280°C cho ra lớp men rạn đều như mạng nhện độc bản.' },
    { step: '06', title: 'Bảo Chứng Chuỗi Khối', desc: 'Kiểm định âm vang chuông khánh, cấp Hộ Chiếu Di Sản Số trên Blockchain.' }
  ];

  const featuredMasterpieces = [
    {
      id: 101,
      name: 'Đôi Lục Bình Men Rạn Bát Tràng Cổ - Tích Cá Chép Vượt Vũ Môn',
      village: 'Làng Gốm Bát Tràng',
      artisan: 'Bùi Hoài Nam',
      price: 48500000,
      image: '/images/luc-binh-men-ran-bat-trang.jpg',
      passportCode: 'VN-BT882194',
      isUnique: true
    },
    {
      id: 102,
      name: 'Khăn Choàng Lụa Tơ Tằm Dệt Vân Mây Hoàng Gia',
      village: 'Làng Lụa Vạn Phúc',
      artisan: 'Đỗ Thị Kim',
      price: 3200000,
      image: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80',
      passportCode: 'VN-VP102834',
      isUnique: false
    },
    {
      id: 103,
      name: 'Bình Hút Lộc Men Lam Cổ Triều Nguyễn Đắp Nổi',
      village: 'Làng Gốm Bát Tràng',
      artisan: 'Trần Văn Hải',
      price: 18900000,
      image: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=800&q=80',
      passportCode: 'VN-BT559102',
      isUnique: true
    }
  ];

  return (
    <div className="space-y-24 pb-20">
      {/* SECTION 1: HERO “EVERY CRAFT HAS A STORY” */}
      <section className="relative overflow-hidden pt-12 md:pt-20 pb-16 bg-gradient-to-b from-[#FDFBF7] via-[#F8F4EC] to-[#FDFBF7] border-b border-heritage-border">
        {/* Subtle Paper Texture Background */}
        <div 
          className="absolute inset-0 opacity-[0.035] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(#1C2D37 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }}
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Cột chữ Hero */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-heritage-surface border border-heritage-gold/50 shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-heritage-gold animate-pulse" />
                <span className="text-xs font-bold tracking-widest uppercase text-heritage-indigo">
                  Bảo Tàng Di Sản Số &amp; Chợ Nghệ Nhân Việt Nam
                </span>
              </div>

              <div className="space-y-3">
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-heading font-bold text-heritage-indigo leading-[1.15] tracking-tight">
                  Every Craft <br />
                  <span className="italic font-serif text-heritage-red">Has A Story.</span>
                </h1>
                <p className="text-base sm:text-lg text-heritage-subtext leading-relaxed max-w-xl mx-auto lg:mx-0 font-sans">
                  Khám phá di sản ngàn năm của dân tộc qua đôi bàn tay tài hoa của nghệ nhân. Mỗi tác phẩm được trao một 
                  <strong className="text-heritage-indigo"> Hộ Chiếu Di Sản Số</strong> bảo chứng nguồn gốc bất biến trên Blockchain.
                </p>
              </div>

              {/* Nút Call To Action */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Button
                  variant="heritage"
                  size="lg"
                  onClick={() => onNavigateTab('catalog')}
                  className="w-full sm:w-auto px-7 py-3.5 text-sm font-bold shadow-heritage-card group"
                >
                  <ShoppingBag className="w-4 h-4 mr-2 text-heritage-gold" />
                  <span>Khám Phá Chợ Di Sản</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onOpenPassport('VN-BT882194')}
                  className="w-full sm:w-auto px-6 py-3.5 text-sm font-bold bg-white/90 hover:bg-white border-heritage-border text-heritage-indigo shadow-2xs"
                >
                  <QrCode className="w-4 h-4 mr-2 text-heritage-red" />
                  <span>Tra Cứu Hộ Chiếu Số</span>
                </Button>
              </div>

              {/* Trust Badges */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-heritage-border text-left">
                <div>
                  <span className="text-2xl font-bold font-heading text-heritage-red block">54+</span>
                  <span className="text-[11px] text-heritage-subtext">Làng Nghề Truyền Thống</span>
                </div>
                <div>
                  <span className="text-2xl font-bold font-heading text-heritage-indigo block">1.280+</span>
                  <span className="text-[11px] text-heritage-subtext">Nghệ Nhân Tinh Hoa</span>
                </div>
                <div>
                  <span className="text-2xl font-bold font-heading text-heritage-gold block">100%</span>
                  <span className="text-[11px] text-heritage-subtext">Bảo Chứng Blockchain</span>
                </div>
              </div>
            </div>

            {/* Cột 3D Centerpiece Viewer */}
            <div className="lg:col-span-6 relative flex items-center justify-center">
              <div className="w-full max-w-lg relative">
                {/* Halo Background Glow */}
                <div 
                  className="absolute -inset-4 rounded-3xl opacity-30 blur-2xl pointer-events-none"
                  style={{
                    background: 'radial-gradient(circle, rgba(197, 154, 63, 0.4) 0%, rgba(139, 30, 30, 0.2) 60%, transparent 100%)'
                  }}
                />

                <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-heritage-gold/50 bg-heritage-paper">
                  <ModelViewer3D
                    poster="/images/luc-binh-men-ran-bat-trang.jpg"
                    alt="Lục Bình Men Rạn Bát Tràng - Độc Bản Di Sản"
                  />
                </div>

                {/* Floating Badge Hộ Chiếu 3D */}
                <div 
                  onClick={() => onOpenPassport('VN-BT882194')}
                  className="absolute -bottom-5 right-4 bg-white/95 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-heritage-gold/60 shadow-xl cursor-pointer hover:scale-105 transition-all flex items-center gap-3 z-20"
                >
                  <div className="w-9 h-9 rounded-xl bg-heritage-red text-white flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-heritage-gold" />
                  </div>
                  <div>
                    <span className="text-[10px] text-heritage-subtext block uppercase font-mono">Bảo chứng độc bản</span>
                    <strong className="text-xs text-heritage-indigo font-mono">HP-BTG-2026-000128</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: EXPLORE VIETNAMESE HERITAGE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-heritage-red">
            Hành Trình Di Sản Qua Các Miền Đất
          </span>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-heritage-indigo">
            Khám Phá Tinh Hoa Nghề Truyền Thống
          </h2>
          <p className="text-sm text-heritage-subtext">
            Bốn dòng chảy thủ công tiêu biểu kết tinh từ hồn thiêng sông núi và trí tuệ ngàn đời của người Việt.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {craftRegions.map((region, idx) => (
            <div
              key={idx}
              onClick={() => onNavigateTab('catalog')}
              className="bg-white rounded-3xl border border-heritage-border overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer flex flex-col group"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={region.image}
                  alt={region.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-heritage-indigo/80 backdrop-blur text-white text-[11px] font-bold px-3 py-1 rounded-full border border-white/20">
                  {region.tag}
                </div>
                <div className="absolute bottom-3 right-3 bg-white/90 backdrop-blur text-heritage-indigo text-[10px] font-mono font-bold px-2.5 py-1 rounded-full">
                  {region.century}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-heritage-red font-bold block">
                    {region.village}
                  </span>
                  <h3 className="font-heading font-bold text-lg text-heritage-indigo group-hover:text-heritage-red transition-colors mt-0.5">
                    {region.title}
                  </h3>
                  <p className="text-xs text-heritage-subtext line-clamp-3 leading-relaxed mt-2">
                    {region.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-heritage-border flex items-center justify-between text-xs font-bold text-heritage-indigo group-hover:text-heritage-red">
                  <span>Khám phá tác phẩm</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: MEET THE ARTISANS (Digital Artisan Portrait & Audio Waveform) */}
      <section className="bg-heritage-surface/60 py-16 border-y border-heritage-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-heritage-gold">
                Những Người Thổi Hồn Vào Đất Và Tơ
              </span>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold text-heritage-indigo">
                Gặp Gỡ Các Nghệ Nhân Tinh Hoa
              </h2>
              <p className="text-sm text-heritage-subtext">
                Lắng nghe câu chuyện, triết lý và giọng nói chân thực từ những nghệ nhân dành trọn đời cho di sản.
              </p>
            </div>

            <Button
              variant="heritage"
              onClick={() => onNavigateTab('community')}
              className="self-start md:self-auto text-xs shadow-sm"
            >
              Xem Toàn Bộ Nghệ Nhân
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {featuredArtisans.map((artisan, index) => (
              <div
                key={index}
                className="bg-white rounded-3xl border border-heritage-border p-6 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <img
                      src={artisan.image}
                      alt={artisan.name}
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-heritage-gold shadow-md shrink-0"
                    />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-heritage-gold block">
                        {artisan.title}
                      </span>
                      <h3 className="font-heading font-bold text-base text-heritage-indigo">
                        {artisan.name}
                      </h3>
                      <p className="text-xs text-heritage-subtext">{artisan.village}</p>
                      <span className="inline-block mt-1 text-[10px] font-mono text-heritage-red font-bold">
                        {artisan.experience}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-heritage-surface border-l-4 border-heritage-red italic text-xs font-serif text-heritage-indigo leading-relaxed">
                    "{artisan.quote}"
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-heritage-border">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-heritage-subtext">Chuyên môn:</span>
                    <strong className="text-heritage-indigo">{artisan.specialty}</strong>
                  </div>

                  <div className="p-2.5 rounded-xl bg-heritage-paper border border-heritage-border flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                        className="w-7 h-7 rounded-full bg-heritage-red text-white flex items-center justify-center shadow-xs"
                      >
                        {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-heritage-gold" />}
                      </button>
                      <span className="text-[11px] font-bold text-heritage-indigo">Ký sự giọng nói</span>
                    </div>

                    <div className="flex items-end gap-1 h-4">
                      {[6, 12, 4, 16, 8, 14].map((h, i) => (
                        <div
                          key={i}
                          className={`w-1 rounded-full bg-heritage-gold ${isPlayingAudio ? 'animate-wave-bar' : ''}`}
                          style={{ height: isPlayingAudio ? undefined : `${h}px` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: SEE HOW IT'S MADE (Cinematic Documentary Preview) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-heritage-indigo rounded-3xl p-8 sm:p-12 text-white border-2 border-heritage-gold/50 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="text-xs uppercase tracking-widest text-heritage-gold font-bold">
              Quy Trình Tạo Tác Thủ Công
            </span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white">
              Hành Trình Sinh Ra Một Tác Phẩm
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Mỗi sản phẩm là kết tinh của 6 bước chế tác khắt khe, kéo dài hàng trăm giờ nung lửa và chuốt gọt tỉ mỉ để đạt chuẩn di sản quốc gia.
            </p>
          </div>

          <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-8">
            {craftingSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2 hover:bg-white/20 transition-colors"
              >
                <span className="font-heading font-bold text-2xl text-heritage-gold block">
                  {step.step}
                </span>
                <h4 className="font-bold text-xs text-white">{step.title}</h4>
                <p className="text-[11px] text-white/70 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-white/70">
              Xem toàn bộ phim tài liệu 4K quy trình chế tác gốm Bát Tràng và lụa Vạn Phúc.
            </span>
            <Button
              variant="heritage"
              onClick={() => onOpenPassport('VN-BT882194')}
              className="shadow-lg text-xs"
            >
              <Play className="w-4 h-4 mr-2 text-heritage-gold" />
              Xem Phim Ký Sự Di Sản
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 5: OWN A PIECE OF HERITAGE (Featured Masterpieces with 3D Preview) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-heritage-red">
              Bộ Sưu Tập Độc Bản &amp; Tiêu Biểu
            </span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-heritage-indigo">
              Sở Hữu Một Phần Di Sản
            </h2>
            <p className="text-sm text-heritage-subtext">
              Mỗi tác phẩm đi kèm chứng thư số trên blockchain, bảo đảm tính xác thực và quyền sở hữu độc quyền.
            </p>
          </div>

          <Button
            variant="secondary"
            onClick={() => onNavigateTab('catalog')}
            className="self-start md:self-auto text-xs"
          >
            Xem Tất Cả Trong Chợ Di Sản
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featuredMasterpieces.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-3xl border border-heritage-border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group"
            >
              <div className="relative h-64 overflow-hidden bg-stone-100">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {item.isUnique && (
                  <span className="absolute top-3 left-3 bg-heritage-red text-white text-[11px] font-bold px-3 py-1 rounded-full shadow-sm">
                    Độc Bản (1 of 1)
                  </span>
                )}
                <div 
                  onClick={() => onOpenPassport(item.passportCode)}
                  className="absolute top-3 right-3 bg-white/90 backdrop-blur px-2.5 py-1 rounded-full text-[11px] font-semibold text-emerald-800 border border-emerald-200 flex items-center gap-1 shadow-sm cursor-pointer hover:bg-white"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Có Hộ Chiếu Số</span>
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-xs text-heritage-subtext uppercase tracking-wider block font-semibold">
                    {item.village}
                  </span>
                  <h3 className="font-heading font-bold text-base text-heritage-indigo group-hover:text-heritage-red transition-colors mt-1">
                    {item.name}
                  </h3>
                  <p className="text-xs text-heritage-subtext mt-1">
                    Nghệ nhân: <strong className="text-heritage-indigo">{item.artisan}</strong>
                  </p>
                </div>

                <div className="pt-4 border-t border-heritage-border flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-heritage-subtext block">Giá bảo chứng:</span>
                    <span className="text-base font-bold font-sans text-heritage-red">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenPassport(item.passportCode)}
                      title="Xem Hộ Chiếu 3D"
                      className="text-xs"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      Hộ Chiếu
                    </Button>
                    <Button
                      variant="heritage"
                      size="sm"
                      onClick={() => onNavigateTab('catalog')}
                      className="text-xs"
                    >
                      Đặt Mua
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: EXPLORE HERITAGE VILLAGES (Interactive Map CTA) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-heritage-surface rounded-3xl p-8 sm:p-12 border border-heritage-border grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-heritage-red">
              Bản Đồ Không Gian Làng Nghề Số
            </span>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-heritage-indigo">
              Thăm Quan &amp; Trải Nghiệm Làng Nghề Trực Tuyến
            </h2>
            <p className="text-sm text-heritage-subtext leading-relaxed">
              Khám phá tọa độ GIS của hơn 54 làng nghề truyền thống trên khắp ba miền Bắc - Trung - Nam. Xem vị trí xưởng lò, di tích tổ nghề và đặt lịch tour trải nghiệm thực tế cùng nghệ nhân.
            </p>
            <div className="pt-2">
              <Button
                variant="heritage"
                size="lg"
                onClick={() => onNavigateTab('map')}
                className="shadow-sm"
              >
                <Compass className="w-4 h-4 mr-2 text-heritage-gold" />
                Mở Bản Đồ Di Sản Toàn Cảnh
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div 
              onClick={() => onNavigateTab('map')}
              className="relative aspect-video rounded-2xl overflow-hidden border-2 border-heritage-gold/40 shadow-xl cursor-pointer group"
            >
              <img
                src="https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80"
                alt="Bản đồ Làng Nghề"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors flex items-center justify-center text-white">
                <div className="text-center space-y-1">
                  <MapPin className="w-8 h-8 text-heritage-gold mx-auto animate-bounce" />
                  <span className="font-bold text-sm block">Khám Phá Trên Bản Đồ</span>
                  <span className="text-[11px] text-white/80">Tương tác trực quan 3D</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7: PRESERVE THE FUTURE (Crowdfunding & Preservation Impact) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-gradient-to-r from-[#1C2D37] via-[#2A3F4C] to-[#1C2D37] text-white rounded-3xl p-8 sm:p-12 border border-heritage-gold shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <span className="text-xs uppercase tracking-widest text-heritage-gold font-bold">
              Chung Tay Bảo Tồn Di Sản Dân Tộc
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white">
              Gìn Giữ Tinh Hoa Cho Các Thế Hệ Mai Sau
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Mỗi giao dịch hoặc đóng góp quỹ cộng đồng đều được ghi nhận minh bạch trên sổ cái. 100% ngân sách gây quỹ được đối soát trực tiếp hỗ trợ nghệ nhân lớn tuổi và truyền nghề cho thế hệ trẻ.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <Button
              variant="heritage"
              size="lg"
              onClick={() => onNavigateTab('community')}
              className="text-xs font-bold shadow-lg"
            >
              <HeartHandshake className="w-4 h-4 mr-2 text-heritage-gold" />
              Gây Quỹ Bảo Tồn Di Sản
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};
