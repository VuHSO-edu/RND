import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Compass, ShoppingBag, ArrowRight, ShieldCheck, 
  QrCode, Play, Eye, MapPin, 
  ChevronRight, Hammer, HeartHandshake, Landmark, Award, RefreshCw
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';
import { ArtworkMagnifier } from '../../../components/passport/ArtworkMagnifier';
import { SmartImage } from '../../../components/common/SmartImage';
import { ArtisanRecordingStatus } from '../../../components/common/ArtisanRecordingStatus';
import { fetchVillages, fetchProducts, CraftVillage, Product } from '../../../services/heritageApi';
import { heritageTourApi, TourDetail } from '../../../services/heritageCommunityApi';
import { 
  VIETNAM_VILLAGE_IMAGES, 
  VIETNAM_ARTISAN_PORTRAITS, 
  VIETNAM_PRODUCT_IMAGES 
} from '../../../constants/vietnamHeritageMedia';

export const HeritageMuseumLandingPage: React.FC = () => {
  const navigate = useNavigate();

  const [villages, setVillages] = useState<CraftVillage[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [tours, setTours] = useState<TourDetail[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [dataError, setDataError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const loadDashboardData = useCallback(async () => {
    setDataLoading(true);
    setDataError(false);

    const [villageRes, productRes, tourRes] = await Promise.allSettled([
      fetchVillages().then((res) => {
        if (Array.isArray(res) && res.length > 0) setVillages(res);
      }),
      fetchProducts().then((res) => {
        if (Array.isArray(res) && res.length > 0) setFeaturedProducts(res.slice(0, 3));
      }),
      heritageTourApi.getTours().then((res) => {
        if (Array.isArray(res) && res.length > 0) setTours(res.slice(0, 3));
      })
    ]);

    setDataLoading(false);
    // Báo lỗi trung thực nếu bất kỳ nguồn dữ liệu nào thất bại — không nuốt lỗi
    if (villageRes.status === 'rejected' || productRes.status === 'rejected' || tourRes.status === 'rejected') {
      setDataError(true);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData, retryKey]);

  const handleRetryData = () => {
    setRetryKey((k) => k + 1);
  };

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
    <div className="space-y-20 pb-20 bg-heritage-paper">
      {/* SECTION 1: HERO NEO-HERITAGE */}
      <section className="relative overflow-hidden pt-12 md:pt-20 pb-16 bg-heritage-surface/40 border-b border-heritage-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Cột Nội Dung Chính */}
            <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.15] font-heading font-bold text-heritage-indigo tracking-tight">
                  Bảo tồn tinh hoa kinh kỳ
                  <span className="block mt-1.5 text-heritage-red">kết nối bách nghệ Việt Nam</span>
                </h1>
                <p className="text-sm sm:text-base text-heritage-subtext leading-relaxed max-w-xl mx-auto lg:mx-0 font-sans">
                  Khám phá di sản ngàn năm của dân tộc qua đôi bàn tay tài hoa của nghệ nhân Việt. Mỗi tác phẩm được định danh bằng{' '}
                  <strong className="text-heritage-indigo">Hộ Chiếu Di Sản Số</strong> bảo chứng nguồn gốc bất biến trên sổ cái Blockchain và giao dịch an toàn qua cơ chế Ký quỹ (Escrow).
                </p>
              </div>

              {/* Nút Call To Action */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => onNavigateTab('catalog')}
                  className="w-full sm:w-auto px-8 py-4 text-sm font-bold shadow-md hover:shadow-lg transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-heritage-red"
                >
                  <ShoppingBag className="w-4 h-4 mr-2 text-heritage-goldLight" />
                  <span>Khám Phá Chợ Di Sản</span>
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 motion-safe:transition-transform" />
                </Button>

                <Button
                  variant="secondary"
                  size="lg"
                  onClick={() => onOpenPassport('VN-BT882194')}
                  className="w-full sm:w-auto px-7 py-4 text-sm font-bold bg-white hover:bg-heritage-surface border-heritage-border text-heritage-indigo shadow-xs"
                >
                  <QrCode className="w-4 h-4 mr-2 text-heritage-red" />
                  <span>Tra Cứu Hộ Chiếu Số</span>
                </Button>
              </div>

              {dataError && (
                <div
                  role="status"
                  className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-heritage-terracotta/30 bg-heritage-terracotta/5 px-4 py-3 text-xs text-heritage-ink"
                >
                  <span className="flex items-start gap-2 leading-relaxed">
                    <Landmark className="w-4 h-4 text-heritage-bronze mt-0.5 shrink-0" />
                    <span>
                      Không tải được toàn bộ dữ liệu cập nhật từ máy chủ lúc này. Trang vẫn hiển thị dữ liệu nội bộ đã xác minh, vui lòng thử lại sau.
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={handleRetryData}
                    className="px-3 py-1.5 rounded-lg bg-heritage-bronze text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-[filter] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-heritage-indigo"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Thử Lại
                  </button>
                </div>
              )}

              {/* Chỉ số Bảo Chứng Di Sản */}
              <div className="pt-8 grid grid-cols-3 gap-4 border-t border-heritage-border text-left">
                <div className="p-3 rounded-xl bg-white/70 border border-heritage-border/60">
                  <span className="text-2xl font-bold font-heading text-heritage-red block min-h-[2rem] tabular-nums">
                    {dataLoading ? (
                      <span className="inline-block h-6 w-12 rounded bg-heritage-border/60" aria-hidden="true" />
                    ) : (
                      villages.length > 0 ? `${villages.length}+` : '24+'
                    )}
                  </span>
                  <span className="text-xs text-heritage-subtext font-medium leading-tight block mt-0.5">Làng Nghề Cổ Truyền</span>
                </div>
                <div className="p-3 rounded-xl bg-white/70 border border-heritage-border/60">
                  <span className="text-2xl font-bold font-heading text-heritage-indigo block">400%</span>
                  <span className="text-xs text-heritage-subtext font-medium leading-tight block mt-0.5">Kính Lúp Soi Men Rạn</span>
                </div>
                <div className="p-3 rounded-xl bg-white/70 border border-heritage-border/60">
                  <span className="text-2xl font-bold font-heading text-heritage-bronze block">SHA-256</span>
                  <span className="text-xs text-heritage-subtext font-medium leading-tight block mt-0.5">Sổ Cái Chuỗi Khối</span>
                </div>
              </div>
            </div>

            {/* Cột Trình Chiếu Hiện Vật & Kính Lúp 400% */}
            <div className="lg:col-span-6 relative">
              <div className="bg-white p-5 sm:p-6 rounded-2xl border border-heritage-border shadow-md space-y-4">
                <div className="flex items-center justify-between border-b border-heritage-border pb-4">
                  <div>
                    <span className="text-sm font-semibold text-heritage-subtext block">
                      Hiện vật tiêu biểu quốc gia
                    </span>
                    <h3 className="font-heading font-bold text-base sm:text-lg text-heritage-indigo">
                      Lục Bình Men Rạn Bát Tràng • Tích Cá Chép Vượt Vũ Môn
                    </h3>
                  </div>

                  {/* Con dấu triện đỏ Bảo Chứng Di Sản Việt */}
                  <button
                    type="button"
                    onClick={() => onOpenPassport('VN-BT882194')}
                    className="px-3.5 py-1.5 rounded-xl bg-heritage-red text-white border border-heritage-bronze flex items-center gap-1.5 cursor-pointer hover:brightness-110 transition-[filter] shrink-0 shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-heritage-indigo"
                    title="Nhấn để kiểm tra Hộ Chiếu Di Sản Số"
                  >
                    <ShieldCheck className="w-4 h-4 text-heritage-goldLight" />
                    <span className="text-xs font-bold tracking-wide">Bảo Chứng Di Sản Việt</span>
                  </button>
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

      {/* SECTION 2: BỐN DÒNG CHẢY THỦ CÔNG TRUYỀN THỐNG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-left max-w-2xl space-y-3 mb-12">
          <span className="text-sm font-semibold text-heritage-red block">
            Hành trình di sản qua các miền đất Việt
          </span>
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo">
            Bốn dòng chảy thủ công truyền thống tiêu biểu
          </h2>
          <p className="text-sm text-heritage-subtext leading-relaxed">
            Kết tinh từ nguồn nguyên liệu bản địa và kỹ nghệ truyền đời qua nhiều thế kỷ tại các làng nghề danh tiếng Việt Nam.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {craftRegions.map((region, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onNavigateTab('catalog')}
              className="heritage-card overflow-hidden cursor-pointer flex flex-col group select-none text-left"
            >
              <div className="relative h-56 overflow-hidden bg-heritage-paper">
                <SmartImage
                  src={region.image}
                  alt={region.title}
                  category={region.category}
                  className="w-full h-full object-cover group-hover:scale-105 motion-safe:transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-heritage-indigo/90 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full border border-white/20 flex items-center gap-1.5 shadow-xs">
                  <Hammer className="w-3 h-3 text-heritage-goldLight" />
                  <span>{region.tag}</span>
                </div>
                <div className="absolute bottom-3 right-3 bg-white/95 text-heritage-indigo text-xs font-mono font-bold px-2.5 py-1 rounded-md border border-heritage-border shadow-xs">
                  {region.century}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="text-xs text-heritage-red font-bold block">
                    {region.village}
                  </span>
                  <h3 className="font-heading font-bold text-base text-heritage-indigo group-hover:text-heritage-red transition-colors mt-1">
                    {region.title}
                  </h3>
                  <p className="text-xs text-heritage-subtext line-clamp-3 leading-relaxed mt-2 font-sans">
                    {region.desc}
                  </p>
                </div>

                <div className="pt-3 border-t border-heritage-border flex items-center justify-between text-xs font-bold text-heritage-indigo group-hover:text-heritage-red transition-colors">
                  <span>Khám phá tác phẩm</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 motion-safe:transition-transform" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* SECTION 3: NGHỆ NHÂN TINH HOA VIỆT NAM */}
      <section className="bg-heritage-surface/60 py-16 border-y border-heritage-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <span className="text-sm font-semibold text-heritage-bronze block">
                Chân dung nghệ nhân làng nghề Việt Nam
              </span>
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo">
                Những người gìn giữ hồn đất &amp; lửa nghề
              </h2>
              <p className="text-sm text-heritage-subtext font-sans">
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
                className="heritage-card p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <SmartImage
                      src={artisan.image}
                      alt={artisan.name}
                      category="ARTISAN"
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-heritage-bronze shadow-xs shrink-0"
                    />
                    <div>
                      <span className="text-xs font-bold text-heritage-bronze flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" />
                        {artisan.title}
                      </span>
                      <h3 className="font-heading font-bold text-base text-heritage-indigo">
                        {artisan.name}
                      </h3>
                      <p className="text-xs text-heritage-subtext font-sans">{artisan.village}</p>
                      <span className="inline-block mt-1 text-xs font-mono text-heritage-red font-bold">
                        {artisan.experience}
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-heritage-paper border-l-4 border-heritage-red italic text-xs font-serif text-heritage-indigo leading-relaxed shadow-xs">
                    "{artisan.quote}"
                  </div>
                </div>

                <div className="space-y-3 pt-3 border-t border-heritage-border">
                  <div className="flex items-center justify-between text-xs font-sans">
                    <span className="text-heritage-subtext">Chuyên môn:</span>
                    <strong className="text-heritage-indigo">{artisan.specialty}</strong>
                  </div>

                  <div className="p-3 rounded-xl bg-heritage-paper border border-heritage-border shadow-xs">
                    <ArtisanRecordingStatus
                      title={`Thu âm ${artisan.name}`}
                      subtitle="Ký ức làng nghề 45 năm, đang chờ số hóa bản ghi chính thức"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: QUY TRÌNH TẠO TÁC THỦ CÔNG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="bg-heritage-indigo rounded-2xl p-8 sm:p-12 text-white border-2 border-heritage-bronze/50 shadow-xl relative overflow-hidden">
          <div className="max-w-2xl space-y-3 relative z-10">
            <span className="text-sm font-semibold text-heritage-goldLight block">
              Quy trình tạo tác &amp; kiểm định thực tế
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white">
              6 công đoạn chế tác &amp; cấp hộ chiếu di sản số
            </h2>
            <p className="text-xs sm:text-sm text-white/80 leading-relaxed font-sans">
              Mỗi sản phẩm là kết tinh của quy trình chế tác thủ công nghiêm ngặt tại làng nghề trước khi được Ban quản lý thẩm định và đóng dấu Merkle Root lên Blockchain.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mt-10 relative z-10">
            {craftingSteps.map((step, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white/10 border border-white/15 space-y-2 hover:bg-white/15 hover:border-heritage-goldLight/40 transition-colors duration-200"
              >
                <span className="font-heading font-bold text-2xl text-heritage-goldLight block">
                  {step.step}
                </span>
                <h4 className="font-bold text-xs text-white">{step.title}</h4>
                <p className="text-xs text-white/75 leading-relaxed font-sans">{step.desc}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
            <span className="text-xs text-white/80 font-sans">
              Xem trực tiếp phim tư liệu chế tác tại xưởng và kiểm tra chữ ký số SHA-256 trên trang Hộ Chiếu Di Sản.
            </span>
            <Button
              variant="heritage"
              onClick={() => onOpenPassport('VN-BT882194')}
              className="text-xs px-5 py-2.5 bg-heritage-red hover:bg-heritage-redBright border border-heritage-goldLight/50 shadow-md"
            >
              <Play className="w-4 h-4 mr-2 text-heritage-goldLight" />
              Xem Tư Liệu Chế Tác &amp; Hộ Chiếu Số
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 5: TÁC PHẨM ĐỘC BẢN & TIÊU BIỂU */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="text-sm font-semibold text-heritage-red block">
              Bộ sưu tập tác phẩm đã cấp chứng thư số
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo">
              Sở hữu tác phẩm di sản có bảo chứng
            </h2>
            <p className="text-sm text-heritage-subtext font-sans">
              Mỗi tác phẩm đi kèm Hộ chiếu số Blockchain và được bảo vệ 100% qua hợp đồng Ký quỹ (Escrow).
            </p>
          </div>

          <Button
            variant="secondary"
            onClick={() => onNavigateTab('catalog')}
            className="self-start md:self-auto text-xs px-5 py-2.5 bg-white border-heritage-border text-heritage-indigo hover:bg-heritage-surface shadow-xs font-bold"
          >
            Xem Tất Cả Trong Chợ Di Sản
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayMasterpieces.map((item) => (
            <div
              key={item.id}
              className="heritage-card overflow-hidden flex flex-col group"
            >
              <div className="relative h-64 overflow-hidden bg-heritage-paper">
                <SmartImage
                  src={item.image}
                  alt={item.name}
                  category={item.category}
                  className="w-full h-full object-cover group-hover:scale-105 motion-safe:transition-transform duration-500"
                />
                <button
                  type="button"
                  onClick={() => navigate(`/products/${item.slug}`)}
                  aria-label={`Xem chi tiết tác phẩm: ${item.name}`}
                  className="absolute inset-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-heritage-red"
                />
                {item.isUnique && (
                  <span className="absolute top-3 left-3 bg-white/95 text-heritage-bronze text-xs font-bold px-3 py-1 rounded-full border border-heritage-bronze/40 shadow-xs">
                    Độc Bản (1/1)
                  </span>
                )}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPassport(item.passportCode);
                  }}
                  className="absolute top-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-heritage-celadon border border-heritage-celadon/40 flex items-center gap-1.5 shadow-xs cursor-pointer hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-heritage-red"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-heritage-celadon" />
                  <span>#{item.passportCode}</span>
                </button>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-xs text-heritage-bronze font-bold block">
                    {item.village}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate(`/products/${item.slug}`)}
                    className="w-full font-heading font-bold text-base sm:text-lg text-heritage-indigo group-hover:text-heritage-red transition-colors mt-1 cursor-pointer line-clamp-2 text-left bg-transparent p-0 border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-heritage-red"
                  >
                    {item.name}
                  </button>
                  <p className="text-xs text-heritage-subtext mt-1.5 font-sans">
                    Nghệ nhân chế tác: <strong className="text-heritage-indigo">{item.artisan}</strong>
                  </p>
                </div>

                <div className="pt-4 border-t border-heritage-border flex items-center justify-between">
                  <div>
                    <span className="text-xs text-heritage-subtext block font-semibold">Giá bảo chứng</span>
                    <span className="text-base sm:text-lg font-bold font-sans text-heritage-bronze">
                      {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(item.price)}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenPassport(item.passportCode)}
                      className="text-xs px-3 py-1.5 bg-white border-heritage-border text-heritage-indigo"
                    >
                      <Eye className="w-3.5 h-3.5 mr-1" />
                      Hộ Chiếu
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate(`/products/${item.slug}`)}
                      className="text-xs px-3.5 py-1.5 font-bold"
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
        <div className="bg-white rounded-2xl p-8 sm:p-12 border border-heritage-border shadow-md grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="text-sm font-semibold text-heritage-red block">
              Bản đồ số hóa không gian di sản Việt Nam
            </span>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-heritage-indigo">
              Tra cứu tọa độ 20 di sản văn hóa &amp; đặt lịch thăm làng nghề
            </h2>
            <p className="text-sm text-heritage-subtext leading-relaxed font-sans">
              Khám phá tọa độ địa lý thực tế của Hoàng thành Thăng Long, Văn Miếu - Quốc Tử Giám, Làng gốm Bát Tràng, Làng lụa Vạn Phúc, Làng tranh Đông Hồ và đăng ký trải nghiệm thực tế cùng nghệ nhân.
            </p>
            {tours.length > 0 && (
              <div className="text-xs text-heritage-celadon font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-heritage-celadon" />
                <span>Hiện có {tours.length} hành trình trải nghiệm thực tế đang mở đăng ký trực tuyến.</span>
              </div>
            )}
            <div className="pt-2 flex flex-wrap gap-3.5">
              <Button
                variant="primary"
                size="lg"
                onClick={() => onNavigateTab('map')}
                className="px-6 py-3.5 text-xs font-bold shadow-xs"
              >
                <Compass className="w-4 h-4 mr-2 text-heritage-goldLight" />
                Mở Bản Đồ Di Sản Việt Nam
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => onNavigateTab('community')}
                className="px-6 py-3.5 text-xs font-bold bg-white border-heritage-border text-heritage-indigo hover:bg-heritage-surface"
              >
                <HeartHandshake className="w-4 h-4 mr-2 text-heritage-red" />
                Đặt Tour &amp; Gây Quỹ Bảo Tồn
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <button
              type="button"
              onClick={() => onNavigateTab('map')}
              className="relative aspect-video rounded-2xl overflow-hidden border-2 border-heritage-bronze/40 shadow-md cursor-pointer group p-0 bg-transparent text-left"
              aria-label="Khám Phá Bản Đồ Di Sản Việt Nam"
            >
              <SmartImage
                src={VIETNAM_VILLAGE_IMAGES.HOANG_THANH_THANG_LONG}
                alt="Bản đồ Di sản Làng nghề Việt Nam"
                category="VILLAGE"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-heritage-inkDark/45 group-hover:bg-heritage-inkDark/35 transition-colors flex items-center justify-center text-white">
                <div className="text-center space-y-1.5">
                  <MapPin className="w-9 h-9 text-heritage-goldLight mx-auto drop-shadow-md" />
                  <span className="font-bold text-sm block tracking-wide">Khám Phá Bản Đồ Di Sản Việt Nam</span>
                  <span className="text-xs text-white/85">Tọa độ thực tế 20 điểm di tích &amp; làng nghề</span>
                </div>
              </div>
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
