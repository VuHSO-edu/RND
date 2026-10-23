import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Compass, ShoppingBag, ArrowRight, ShieldCheck, 
  QrCode, Play, Volume2, VolumeX, Eye, MapPin, 
  ChevronRight, Hammer, HeartHandshake, Landmark, Award
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { ArtworkMagnifier } from '../../../components/passport/ArtworkMagnifier';
import { SmartImage } from '../../../components/common/SmartImage';
import { fetchVillages, fetchProducts, CraftVillage, Product } from '../../../services/heritageApi';
import { heritageTourApi, TourDetail } from '../../../services/heritageCommunityApi';
import { 
  VIETNAM_VILLAGE_IMAGES, 
  VIETNAM_ARTISAN_PORTRAITS, 
  VIETNAM_PRODUCT_IMAGES 
} from '../../../constants/vietnamHeritageMedia';

export const HeritageMuseumLandingPage: React.FC = () => {
  const navigate = useNavigate();

  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [villages, setVillages] = useState<CraftVillage[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [tours, setTours] = useState<TourDetail[]>([]);

  useEffect(() => {
    fetchVillages()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) setVillages(res);
      })
      .catch(() => {});

    fetchProducts()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) setFeaturedProducts(res.slice(0, 3));
      })
      .catch(() => {});

    heritageTourApi.getTours()
      .then((res) => {
        if (Array.isArray(res) && res.length > 0) setTours(res.slice(0, 3));
      })
      .catch(() => {});
  }, []);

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

  const craftRegions = [
    {
      title: 'Gốm Sứ Men Rạn Thăng Long',
      village: villages[0]?.name || 'Làng Gốm Bát Tràng',
      century: 'Thế kỷ XIV',
      desc: 'Nét rạn tam hợp trầm mặc nung củi liên tục 36 giờ tạo nên tiếng chuông vang khánh của đất trời Tràng An.',
      image: VIETNAM_VILLAGE_IMAGES.BAT_TRANG,
      tag: 'Tinh hoa gốm men cổ',
      category: 'CERAMIC',
      passportCode: 'VN-BT882194'
    },
    {
      title: 'Lụa Tơ Tằm Hà Đông',
      village: villages[1]?.name || 'Làng Lụa Vạn Phúc',
      century: 'Hơn 1.000 năm',
      desc: 'Sợi tơ vàng óng ánh dệt từ kén tằm phù sa bãi bồi sông Đáy, hoa văn vân mây mộc mạc và mềm mượt tự nhiên.',
      image: VIETNAM_VILLAGE_IMAGES.VAN_PHUC,
      tag: 'Lụa tơ cung tiến',
      category: 'SILK',
      passportCode: 'VN-TC002'
    },
    {
      title: 'Mộc Điêu Khắc Truyền Thống',
      village: 'Làng Mộc Đồng Kỵ & Kim Bồng',
      century: 'Thế kỷ XV',
      desc: 'Nghệ thuật đục chạm tứ linh và cẩn ốc xà cừ tinh xảo qua bàn tay điêu luyện của các nghệ nhân mộc truyền thống.',
      image: VIETNAM_VILLAGE_IMAGES.DONG_KY,
      tag: 'Mộc điêu khắc cổ truyền',
      category: 'WOOD',
      passportCode: 'VN-TC007'
    },
    {
      title: 'Đúc Đồng Đại Bái & Ngũ Xã',
      village: 'Làng Đúc Đồng Đại Bái',
      century: 'Thế kỷ XI',
      desc: 'Kỹ nghệ rót đồng liền khối khảm tam khí, ánh kim cổ kính biểu trưng cho tinh hoa nghệ thuật đúc đồng Việt Nam.',
      image: VIETNAM_VILLAGE_IMAGES.DAI_BAI,
      tag: 'Tinh hoa đúc đồng',
      category: 'BRONZE',
      passportCode: 'VN-TC008'
    }
  ];

  const featuredArtisans = [
    {
      name: 'Nghệ Nhân Bùi Hoài Nam',
      title: 'Nghệ Nhân Nhân Dân',
      village: 'Làng Gốm Bát Tràng (Gia Lâm, Hà Nội)',
      experience: '45 năm tuổi nghề',
      quote: 'Mỗi nếp rạn trên thân bình là một vết nứt thời gian, được nuôi dưỡng bởi hồn đất và tâm huyết của người thợ.',
      image: VIETNAM_ARTISAN_PORTRAITS.MALE_ELDER_POTTERY,
      specialty: 'Phục dựng men rạn cổ truyền triều Lê'
    },
    {
      name: 'Nghệ Nhân Triệu Thị Cát',
      title: 'Nghệ Nhân Ưu Tú',
      village: 'Làng Lụa Vạn Phúc (Hà Đông, Hà Nội)',
      experience: '38 năm tuổi nghề',
      quote: 'Tiếng thoi đưa lách cách đêm ngày là nhịp đập của tổ nghề truyền qua mười thế hệ gìn giữ bên bờ sông Nhuệ.',
      image: VIETNAM_ARTISAN_PORTRAITS.FEMALE_SILK_WEAVER,
      specialty: 'Dệt lụa vân cổ truyền Vạn Phúc'
    },
    {
      name: 'Nghệ Nhân Nguyễn Văn Sính',
      title: 'Nghệ Nhân Ưu Tú',
      village: 'Làng Đúc Đồng Đại Bái (Gia Bình, Bắc Ninh)',
      experience: '35 năm tuổi nghề',
      quote: 'Đồng đỏ nóng chảy chỉ hóa thành di sản khi người thợ đặt vào từng nhát chạm cả sự nhẫn nại và lòng thành kính.',
      image: VIETNAM_ARTISAN_PORTRAITS.MALE_BRONZE_MASTER,
      specialty: 'Chạm khảm tam khí & Đúc đồng nguyên khối'
    }
  ];

  const craftingSteps = [
    { step: '01', title: 'Đất Sét Cao Lanh', desc: 'Chọn lọc đất sét non bãi bồi sông Hồng, lọc lắng qua 4 bể truyền thống trong 90 ngày.' },
    { step: '02', title: 'Bàn Xoay Chuốt Dáng', desc: 'Đôi bàn tay nghệ nhân vuốt tròn từng đường lượn tạo hình hài thanh thoát.' },
    { step: '03', title: 'Phơi Sấy Tự Nhiên', desc: 'Phơi khô chậm rãi trong bóng râm làng nghề, giúp phôi mộc kết khối vững chắc.' },
    { step: '04', title: 'Chấm Men Tro Rạn', desc: 'Nước men tro trấu nếp cái hoa vàng phủ đều lên bề mặt phôi đất thô mộc.' },
    { step: '05', title: 'Lò Nung Củi 36 Giờ', desc: 'Đỏ lửa liên tục ở 1.280°C cho ra lớp men rạn tam hợp tự nhiên độc bản.' },
    { step: '06', title: 'Bảo Chứng Chuỗi Khối', desc: 'Hội đồng làng nghề thẩm định và cấp Hộ Chiếu Di Sản Số bất biến trên Blockchain.' }
  ];

  const defaultMasterpieces = [
    {
      id: 101,
      slug: 'binh-hut-loc-men-ran-bat-trang',
      name: 'Đôi Lục Bình Men Rạn Bát Tràng Cổ - Tích Cá Chép Vượt Vũ Môn',
      village: 'Làng Gốm Bát Tràng',
      artisan: 'Bùi Hoài Nam',
      price: 48500000,
      image: '/images/luc-binh-men-ran-bat-trang.jpg',
      passportCode: 'VN-BT882194',
      category: 'CERAMIC',
      isUnique: true
    },
    {
      id: 102,
      slug: 'khan-lua-to-tam-van-phuc',
      name: 'Khăn Choàng Lụa Tơ Tằm Tự Nhiên Vạn Phúc Dệt Vân Mây',
      village: 'Làng Lụa Vạn Phúc',
      artisan: 'Triệu Thị Cát',
      price: 1250000,
      image: VIETNAM_PRODUCT_IMAGES.TC002,
      passportCode: 'VN-TC002',
      category: 'SILK',
      isUnique: false
    },
    {
      id: 108,
      slug: 'dinh-dong-dai-bai-kham-tam-khi',
      name: 'Đỉnh Đồng Đại Bái Chạm Rồng Chầu Khảm Tam Khí',
      village: 'Làng Đồng Đại Bái',
      artisan: 'Nguyễn Văn Sính',
      price: 8900000,
      image: VIETNAM_PRODUCT_IMAGES.TC008,
      passportCode: 'VN-TC008',
      category: 'BRONZE',
      isUnique: true
    }
  ];

  const displayMasterpieces = featuredProducts.length >= 3
    ? featuredProducts.slice(0, 3).map((p) => ({
        id: p.id,
        slug: p.slug || p.skuCode || String(p.id),
        name: p.name,
        village: p.artisan?.craftVillage?.name || 'Làng Nghề Truyền Thống',
        artisan: p.artisan?.user?.fullName || 'Nghệ Nhân Làng Nghề',
        price: p.price,
        image: p.imageUrl || VIETNAM_PRODUCT_IMAGES.TC001,
        passportCode: p.passportCode || 'VN-BT882194',
        category: p.categoryId === 2 ? 'SILK' : p.categoryId === 4 ? 'LACQUER' : 'CERAMIC',
        isUnique: p.isUniqueArtwork
      }))
    : defaultMasterpieces;

  return (
    <div className="space-y-20 pb-20 bg-[#FBF9F5]">
      {/* SECTION 1: HERO ĐÔNG DƯƠNG NEO-HERITAGE */}
      <section className="relative overflow-hidden pt-10 md:pt-16 pb-16 bg-[#FBF9F5] border-b border-[#E5DCCB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Cột Nội Dung Chính */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#B7791F]/50 shadow-2xs">
                <Landmark className="w-3.5 h-3.5 text-[#8B1E1E]" />
                <span className="text-xs font-bold tracking-wider uppercase text-[#1A365D]">
                  Cổng Số Hóa Di Sản Văn Hóa &amp; Làng Nghề Việt Nam
                </span>
              </div>

              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold text-[#1A365D] leading-[1.2] tracking-tight">
                  Tinh Hoa Di Sản Làng Nghề Việt Nam —{' '}
                  <span className="text-[#8B1E1E]">Hộ Chiếu Số Bảo Chứng Độc Bản</span>
                </h1>
                <p className="text-sm sm:text-base text-[#5C5346] leading-relaxed max-w-xl mx-auto lg:mx-0 font-sans">
                  Khám phá di sản ngàn năm của dân tộc qua đôi bàn tay tài hoa của nghệ nhân Việt. Mỗi tác phẩm được định danh bằng{' '}
                  <strong className="text-[#1A365D]">Hộ Chiếu Di Sản Số</strong> bảo chứng nguồn gốc bất biến trên sổ cái Blockchain và giao dịch an toàn qua cơ chế Ký quỹ (Escrow).
                </p>
              </div>

              {/* Nút Call To Action */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                <Button
                  variant="heritage"
                  size="lg"
                  onClick={() => onNavigateTab('catalog')}
                  className="w-full sm:w-auto px-7 py-3.5 text-sm font-bold shadow-sm group"
                >
                  <ShoppingBag className="w-4 h-4 mr-2 text-[#F3D279]" />
                  <span>Khám Phá Chợ Di Sản</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onOpenPassport('VN-BT882194')}
                  className="w-full sm:w-auto px-6 py-3.5 text-sm font-bold bg-white hover:bg-stone-50 border-[#E5DCCB] text-[#1A365D]"
                >
                  <QrCode className="w-4 h-4 mr-2 text-[#8B1E1E]" />
                  <span>Tra Cứu Hộ Chiếu Số</span>
                </Button>
              </div>

              {/* Chỉ số Bảo Chứng */}
              <div className="pt-6 grid grid-cols-3 gap-4 border-t border-[#E5DCCB] text-left">
                <div>
                  <span className="text-2xl font-bold font-heading text-[#8B1E1E] block">
                    {villages.length > 0 ? `${villages.length}+` : '20+'}
                  </span>
                  <span className="text-xs text-[#5C5346]">Làng Nghề &amp; Di Tích Việt Nam</span>
                </div>
                <div>
                  <span className="text-2xl font-bold font-heading text-[#1A365D] block">400%</span>
                  <span className="text-xs text-[#5C5346]">Kính Lúp Soi Chi Tiết Men Rạn</span>
                </div>
                <div>
                  <span className="text-2xl font-bold font-heading text-[#B7791F] block">SHA-256</span>
                  <span className="text-xs text-[#5C5346]">Bảo Chứng Sổ Cái Blockchain</span>
                </div>
              </div>
            </div>

            {/* Cột Trình Chiếu Hiện Vật Độ Phân Giải Cao & Kính Lúp 400% */}
            <div className="lg:col-span-6 relative">
              <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E5DCCB] shadow-md space-y-3">
                <div className="flex items-center justify-between border-b border-[#E5DCCB] pb-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#8B1E1E] block">
                      Hiện Vật Tiêu Biểu Quốc Gia
                    </span>
                    <h3 className="font-heading font-bold text-base text-[#1A365D]">
                      Lục Bình Men Rạn Bát Tràng • Tích Cá Chép Vượt Vũ Môn
                    </h3>
                  </div>

                  {/* Con dấu triện đỏ Bảo Chứng Di Sản Việt */}
                  <div
                    onClick={() => onOpenPassport('VN-BT882194')}
                    className="px-3 py-1.5 rounded-lg bg-[#8B1E1E] text-white border border-[#B7791F] flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-all shrink-0"
                    title="Nhấn để kiểm tra Hộ Chiếu Di Sản Số"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#F3D279]" />
                    <span className="text-[11px] font-bold tracking-wide">Bảo Chứng Di Sản Việt</span>
                  </div>
                </div>

                <ArtworkMagnifier
                  mainImage="/images/luc-binh-men-ran-bat-trang.jpg"
                  artworkName="Đôi Lục Bình Men Rạn Bát Tràng Cổ"
                  category="CERAMIC"
                  gallery={[
                    { src: '/images/luc-binh-men-ran-bat-trang.jpg', label: 'Toàn cảnh Lục Bình men rạn' },
                    { src: VIETNAM_PRODUCT_IMAGES.TC001, label: 'Bình hút lộc men lam Bát Tràng' },
                    { src: VIETNAM_PRODUCT_IMAGES.TC005, label: 'Gốm Chu Đậu men tro trấu cổ' },
                    { src: VIETNAM_PRODUCT_IMAGES.TC008, label: 'Đỉnh đồng Đại Bái khảm tam khí' },
                  ]}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: KHÁM PHÁ TINH HOA NGHỀ TRUYỀN THỐNG VIỆT NAM */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto space-y-2.5 mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#8B1E1E]">
            Hành Trình Di Sản Qua Các Miền Đất Việt
          </span>
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#1A365D]">
            Bốn Dòng Chảy Thủ Công Truyền Thống Tiêu Biểu
          </h2>
          <p className="text-sm text-[#5C5346]">
            Kết tinh từ nguyên liệu bản địa và kỹ nghệ truyền đời tại các làng nghề danh tiếng Việt Nam.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {craftRegions.map((region, idx) => (
            <div
              key={idx}
              onClick={() => onNavigateTab('catalog')}
              className="bg-white rounded-2xl border border-[#E5DCCB] overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col group"
            >
              <div className="relative h-52 overflow-hidden bg-stone-100">
                <SmartImage
                  src={region.image}
                  alt={region.title}
                  category={region.category}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-[#1A365D]/90 text-white text-[11px] font-bold px-3 py-1 rounded-md border border-white/20 flex items-center gap-1.5">
                  <Hammer className="w-3 h-3 text-[#F3D279]" />
                  <span>{region.tag}</span>
                </div>
                <div className="absolute bottom-3 right-3 bg-white/95 text-[#1A365D] text-[10px] font-mono font-bold px-2.5 py-1 rounded-md border border-[#E5DCCB]">
                  {region.century}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-[#8B1E1E] font-bold block">
                    {region.village}
                  </span>
                  <h3 className="font-heading font-bold text-base text-[#1A365D] group-hover:text-[#8B1E1E] transition-colors mt-0.5">
                    {region.title}
                  </h3>
                  <p className="text-xs text-[#5C5346] line-clamp-3 leading-relaxed mt-2">
                    {region.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E5DCCB] flex items-center justify-between text-xs font-bold text-[#1A365D] group-hover:text-[#8B1E1E]">
                  <span>Khám phá tác phẩm làng nghề</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 3: GẶP GỠ CÁC NGHỆ NHÂN TINH HOA VIỆT NAM */}
      <section className="bg-[#F5EFE6]/70 py-14 border-y border-[#E5DCCB]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#8B1E1E]">
                Chân Dung Nghệ Nhân Làng Nghề Việt Nam
              </span>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#1A365D]">
                Những Người Gìn Giữ Lửa Nghề Truyền Thống
              </h2>
              <p className="text-sm text-[#5C5346]">
                Lắng nghe câu chuyện và triết lý chế tác từ những nghệ nhân Việt Nam dành trọn đời bảo tồn di sản cha ông.
              </p>
            </div>

            <Button
              variant="heritage"
              onClick={() => onNavigateTab('community')}
              className="self-start md:self-auto text-xs shadow-xs"
            >
              Xem Không Gian Cộng Đồng &amp; Tour Làng Nghề
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {featuredArtisans.map((artisan, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl border border-[#E5DCCB] p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <SmartImage
                      src={artisan.image}
                      alt={artisan.name}
                      category="ARTISAN"
                      className="w-20 h-20 rounded-xl object-cover border-2 border-[#B7791F] shadow-xs shrink-0"
                    />
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#B7791F] flex items-center gap-1">
                        <Award className="w-3 h-3" />
                        {artisan.title}
                      </span>
                      <h3 className="font-heading font-bold text-base text-[#1A365D]">
                        {artisan.name}
                      </h3>
                      <p className="text-xs text-[#5C5346]">{artisan.village}</p>
                      <span className="inline-block mt-1 text-[11px] font-mono text-[#8B1E1E] font-bold">
                        {artisan.experience}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FBF9F5] border-l-4 border-[#8B1E1E] italic text-xs font-serif text-[#1A365D] leading-relaxed">
                    "{artisan.quote}"
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-[#E5DCCB]">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#5C5346]">Chuyên môn:</span>
                    <strong className="text-[#1A365D]">{artisan.specialty}</strong>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#FBF9F5] border border-[#E5DCCB] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsPlayingAudio(!isPlayingAudio)}
                        className="w-7 h-7 rounded-lg bg-[#8B1E1E] text-white flex items-center justify-center cursor-pointer"
                      >
                        {isPlayingAudio ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5 text-[#F3D279]" />}
                      </button>
                      <span className="text-[11px] font-bold text-[#1A365D]">Thu âm lời kể nghệ nhân</span>
                    </div>

                    <div className="flex items-end gap-1 h-4">
                      {[6, 12, 5, 14, 8, 12].map((h, i) => (
                        <div
                          key={i}
                          className="w-1 rounded-full bg-[#B7791F]"
                          style={{ height: `${h}px` }}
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

      {/* SECTION 4: QUY TRÌNH TẠO TÁC THỦ CÔNG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#1A365D] rounded-2xl p-8 sm:p-10 text-white border border-[#B7791F]/50 shadow-md">
          <div className="max-w-2xl space-y-3">
            <span className="text-xs uppercase tracking-widest text-[#F3D279] font-bold">
              Quy Trình Tạo Tác &amp; Kiểm Định Thực Tế
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white">
              6 Công Đoạn Chế Tác &amp; Cấp Hộ Chiếu Di Sản Số
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed">
              Mỗi sản phẩm là kết tinh của quy trình chế tác thủ công nghiêm ngặt tại làng nghề trước khi được Ban quản lý thẩm định và đóng dấu Merkle Root lên Blockchain.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mt-8">
            {craftingSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-white/10 border border-white/15 space-y-2 hover:bg-white/15 transition-colors"
              >
                <span className="font-heading font-bold text-2xl text-[#F3D279] block">
                  {step.step}
                </span>
                <h4 className="font-bold text-xs text-white">{step.title}</h4>
                <p className="text-[11px] text-white/75 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-xs text-white/80">
              Xem trực tiếp phim tư liệu chế tác tại xưởng và kiểm tra chữ ký số SHA-256 trên trang Hộ Chiếu Di Sản.
            </span>
            <Button
              variant="heritage"
              onClick={() => onOpenPassport('VN-BT882194')}
              className="text-xs"
            >
              <Play className="w-4 h-4 mr-2 text-[#F3D279]" />
              Xem Tư Liệu Chế Tác &amp; Hộ Chiếu Số
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 5: TÁC PHẨM ĐỘC BẢN & TIÊU BIỂU */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-[#8B1E1E]">
              Bộ Sưu Tập Tác Phẩm Đã Cấp Chứng Thư Số
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#1A365D]">
              Sở Hữu Tác Phẩm Di Sản Có Bảo Chứng
            </h2>
            <p className="text-sm text-[#5C5346]">
              Mỗi tác phẩm đi kèm Hộ chiếu số Blockchain và được bảo vệ 100% qua hợp đồng Ký quỹ (Escrow).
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {displayMasterpieces.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-[#E5DCCB] overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col group"
            >
              <div
                onClick={() => navigate(`/products/${item.slug}`)}
                className="relative h-60 overflow-hidden bg-stone-100 cursor-pointer"
              >
                <SmartImage
                  src={item.image}
                  alt={item.name}
                  category={item.category}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {item.isUnique && (
                  <span className="absolute top-3 left-3 bg-[#8B1E1E] text-white text-[11px] font-bold px-3 py-1 rounded-md shadow-xs">
                    Độc Bản (1/1)
                  </span>
                )}
                <div 
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPassport(item.passportCode);
                  }}
                  className="absolute top-3 right-3 bg-white/95 px-2.5 py-1 rounded-md text-[11px] font-semibold text-[#2C7A7B] border border-[#2C7A7B]/30 flex items-center gap-1 shadow-xs cursor-pointer hover:bg-white"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#2C7A7B]" />
                  <span>#{item.passportCode}</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-xs text-[#5C5346] uppercase tracking-wider block font-semibold">
                    {item.village}
                  </span>
                  <h3
                    onClick={() => navigate(`/products/${item.slug}`)}
                    className="font-heading font-bold text-base text-[#1A365D] group-hover:text-[#8B1E1E] transition-colors mt-1 cursor-pointer line-clamp-2"
                  >
                    {item.name}
                  </h3>
                  <p className="text-xs text-[#5C5346] mt-1">
                    Nghệ nhân chế tác: <strong className="text-[#1A365D]">{item.artisan}</strong>
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E5DCCB] flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-[#5C5346] block">Giá bảo chứng:</span>
                    <span className="text-base font-bold font-sans text-[#8B1E1E]">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenPassport(item.passportCode)}
                      className="text-xs"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      Hộ Chiếu
                    </Button>
                    <Button
                      variant="heritage"
                      size="sm"
                      onClick={() => navigate(`/products/${item.slug}`)}
                      className="text-xs"
                    >
                      Chi Tiết
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* SECTION 6: BẢN ĐỒ SỐ & DU LỊCH TRẢI NGHIỆM LÀNG NGHỀ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-[#FFFDF9] rounded-2xl p-8 sm:p-10 border border-[#E5DCCB] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-[#8B1E1E]">
              Bản Đồ Số Hóa Không Gian Di Sản Việt Nam
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#1A365D]">
              Tra Cứu Tọa Độ 20 Di Sản Văn Hóa &amp; Đặt Lịch Thăm Làng Nghề
            </h2>
            <p className="text-sm text-[#5C5346] leading-relaxed">
              Khám phá tọa độ địa lý thực tế của Hoàng thành Thăng Long, Văn Miếu - Quốc Tử Giám, Làng gốm Bát Tràng, Làng lụa Vạn Phúc, Làng tranh Đông Hồ và đăng ký trải nghiệm thực tế cùng nghệ nhân.
            </p>
            {tours.length > 0 && (
              <div className="text-xs text-[#2C7A7B] font-semibold">
                Hiện có {tours.length} hành trình trải nghiệm thực tế đang mở đăng ký trực tuyến.
              </div>
            )}
            <div className="pt-2 flex flex-wrap gap-3">
              <Button
                variant="heritage"
                size="lg"
                onClick={() => onNavigateTab('map')}
              >
                <Compass className="w-4 h-4 mr-2 text-[#F3D279]" />
                Mở Bản Đồ Di Sản Việt Nam
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onNavigateTab('community')}
              >
                <HeartHandshake className="w-4 h-4 mr-2 text-[#8B1E1E]" />
                Đặt Tour &amp; Gây Quỹ Bảo Tồn
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div 
              onClick={() => onNavigateTab('map')}
              className="relative aspect-video rounded-xl overflow-hidden border border-[#B7791F]/50 shadow-md cursor-pointer group"
            >
              <SmartImage
                src={VIETNAM_VILLAGE_IMAGES.HOANG_THANH_THANG_LONG}
                alt="Bản đồ Di sản Làng nghề Việt Nam"
                category="VILLAGE"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/45 group-hover:bg-black/35 transition-colors flex items-center justify-center text-white">
                <div className="text-center space-y-1">
                  <MapPin className="w-8 h-8 text-[#F3D279] mx-auto" />
                  <span className="font-bold text-sm block">Khám Phá Bản Đồ Di Sản Việt Nam</span>
                  <span className="text-[11px] text-white/85">Tọa độ thực tế 20 điểm di tích &amp; làng nghề</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
