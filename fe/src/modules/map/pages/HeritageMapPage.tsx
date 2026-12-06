import React, { useState, useEffect, useRef, useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import L from 'leaflet';
import { Modal } from 'antd';
import {
  MapPin,
  Navigation,
  Search,
  Compass,
  Tag,
  ChevronRight,
  Layers,
  Plus,
  Crosshair,
  MapPinned,
  Edit3,
  ShieldCheck,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import { fetchVillages, CraftVillage } from '../../../services/heritageApi';
import { Button } from '../../../components/ui/Button';
import { CanAccess } from '../../../components/auth/CanAccess';
import { useAuthStore } from '../../../stores/useAuthStore';
import { VIETNAM_VILLAGE_IMAGES } from '../../../constants/vietnamHeritageMedia';
import { HERITAGE_IMAGE_PATH } from '../../../constants/imageRegistry';
import { HeritageDataEntryModal } from '../components/HeritageDataEntryModal';
import { HeritageModal } from '../../../components/ui/HeritageModal';
import { MapCoordinatePicker } from '../components/MapCoordinatePicker';
import { ProposeLocationModal } from '../components/ProposeLocationModal';
import { apiClient } from '../../../services/apiClient';

// Mock danh sách bổ sung nếu backend chưa nạp kịp
// 12 Làng nghề thủ công truyền thống tiêu biểu (TC001 - TC012)
const FALLBACK_VILLAGES: CraftVillage[] = [
  {
    id: 1,
    name: 'Làng Gốm Bát Tràng',
    slug: 'lang-gom-bat-trang',
    region: 'Bac_Bo',
    province: 'Hà Nội',
    historicalSummary: 'Làng gốm Bát Tràng hình thành từ thời nhà Lý (hơn 700 năm), nổi danh với dòng men lam, men rạn tam thái độc đáo được lưu giữ qua nhiều thế hệ.',
    foundingYearEstimate: 1352,
    latitude: 20.9781,
    longitude: 105.9125,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.BAT_TRANG
  },
  {
    id: 2,
    name: 'Làng Lụa Vạn Phúc',
    slug: 'lang-lua-van-phuc',
    region: 'Bac_Bo',
    province: 'Hà Nội',
    historicalSummary: 'Làng nghề dệt lụa tơ tằm truyền thống hơn 1.000 năm tuổi, nổi tiếng với lụa vân mỏng nhẹ, hoa văn cung đình thanh nhã.',
    foundingYearEstimate: 1020,
    latitude: 20.9792,
    longitude: 105.7728,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.VAN_PHUC
  },
  {
    id: 3,
    name: 'Làng Nón Lá Chuông',
    slug: 'lang-non-chuong',
    region: 'Bac_Bo',
    province: 'Hà Nội',
    historicalSummary: 'Làng nghề làm nón lá truyền thống hàng trăm năm tuổi tại Thanh Oai. Nổi tiếng với nón quai thao 16 vành đan tỉ mỉ, phiên chợ nón họp vào các ngày 4, 10, 14, 20, 24, 30 âm lịch.',
    foundingYearEstimate: 1680,
    latitude: 20.8521,
    longitude: 105.7612,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.LANG_CHUONG
  },
  {
    id: 4,
    name: 'Làng Tranh Dân Gian Đông Hồ',
    slug: 'lang-tranh-dong-ho',
    region: 'Bac_Bo',
    province: 'Bắc Ninh',
    historicalSummary: 'Di sản văn hóa phi vật thể quốc gia, in mộc bản trên giấy điệp tự nhiên quét bằng vỏ sò sò điệp óng ánh, gam màu chế từ tro rơm, hoa hòe, sỏi son.',
    foundingYearEstimate: 1550,
    latitude: 21.0967,
    longitude: 106.0961,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.BAU_TRUC
  },
  {
    id: 5,
    name: 'Làng Gốm Chu Đậu',
    slug: 'lang-gom-chu-dau',
    region: 'Bac_Bo',
    province: 'Hải Dương',
    historicalSummary: 'Cái nôi gốm bác học thế kỷ XIV–XVII nổi danh với men tro trấu tự nhiên được xác lập kỷ lục độc bản. Gốm Chu Đậu chu du khắp các đại dương và hiện diện trong 46 bảo tàng quốc tế danh giá.',
    foundingYearEstimate: 1380,
    latitude: 20.9715,
    longitude: 106.3524,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.CHU_DAU
  },
  {
    id: 6,
    name: 'Làng Mây Tre Đan Phú Vinh',
    slug: 'lang-may-tre-phu-vinh',
    region: 'Bac_Bo',
    province: 'Hà Nội',
    historicalSummary: 'Được mệnh danh là miền đất của "bàn tay vàng" mây tre đan. Các nghệ nhân có thể chẻ sợi mây mảnh như tơ sợi và đan thành tranh chân dung, đồ mỹ nghệ xuất khẩu toàn cầu.',
    foundingYearEstimate: 1700,
    latitude: 20.8924,
    longitude: 105.6983,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.MAI_CHAU
  },
  {
    id: 7,
    name: 'Làng Sơn Mài Hạ Thái',
    slug: 'lang-son-mai-ha-thai',
    region: 'Bac_Bo',
    province: 'Hà Nội',
    historicalSummary: 'Khởi phát từ nghề sơn son thếp vàng cung đình thời Lê, các nghệ nhân Hạ Thái kế thừa kỹ thuật sơn ta tự nhiên, cẩn xà cừ, cẩn vỏ trứng và dát vàng quỳ lộng lẫy qua hàng chục lớp mài nước.',
    foundingYearEstimate: 1650,
    latitude: 20.8872,
    longitude: 105.8521,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.HA_THAI_SON_MAI
  },
  {
    id: 8,
    name: 'Làng Đúc Đồng Đại Bái',
    slug: 'lang-dong-dai-bai',
    region: 'Bac_Bo',
    province: 'Bắc Ninh',
    historicalSummary: 'Làng nghề gò đúc đồng cổ xưa thờ tổ nghề Nguyễn Công Truyền từ thời Tiền Lê (thế kỷ XI). Nổi tiếng với kỹ nghệ đúc tượng đồng liền khối, đỉnh đồng, chuông đồng và chạm khảm tam khí ngũ sắc.',
    foundingYearEstimate: 1018,
    latitude: 21.0825,
    longitude: 106.1824,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.DAI_BAI
  },
  {
    id: 9,
    name: 'Làng Thổ Cẩm Mai Châu',
    slug: 'lang-tho-cam-mai-chau',
    region: 'Bac_Bo',
    province: 'Hòa Bình',
    historicalSummary: 'Không gian văn hóa dệt thổ cẩm của người Thái vùng thung lũng Bản Lác và Pom Coọng. Từng tấm vải được nhuộm từ lá chàm, củ nâu rừng và dệt thủ công hoa văn kỷ hà giàu bản sắc Tây Bắc.',
    foundingYearEstimate: 1450,
    latitude: 20.6658,
    longitude: 105.0841,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.MAI_CHAU
  },
  {
    id: 10,
    name: 'Làng Nón Bài Thơ Xứ Huế',
    slug: 'lang-non-bai-tho-hue',
    region: 'Trung_Bo',
    province: 'Thừa Thiên Huế',
    historicalSummary: 'Nghề làm nón bài thơ trứ danh tại các làng Tây Hồ, Phủ Cam ven sông Hương. Chiếc nón 2 lớp lá trắng nõn giấu bên trong hình ảnh danh thắng và câu thơ chìm thanh tao xứ kinh kỳ.',
    foundingYearEstimate: 1720,
    latitude: 16.4637,
    longitude: 107.5909,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.NON_HUE
  },
  {
    id: 11,
    name: 'Làng Gốm Chăm Bàu Trúc',
    slug: 'lang-gom-bau-truc',
    region: 'Trung_Bo',
    province: 'Ninh Thuận',
    historicalSummary: 'Di sản văn hóa phi vật thể của nhân loại được UNESCO vinh danh khẩn cấp. Nung lộ thiên bằng củi và rơm rạ, phụ nữ Chăm chuốt gốm đi giật lùi bằng đôi tay không dùng bàn xoay.',
    foundingYearEstimate: 1150,
    latitude: 11.5173,
    longitude: 108.9567,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.BAU_TRUC
  },
  {
    id: 12,
    name: 'Làng Gốm Sứ Lái Thiêu',
    slug: 'lang-gom-lai-thieu',
    region: 'Nam_Bo',
    province: 'Bình Dương',
    historicalSummary: 'Nôi gốm truyền thống Nam Bộ hơn 160 năm bên sông Sài Gòn. Nổi danh với dòng gốm gia dụng men da lươn ấm áp, hoa văn con gà trống vẽ tay mộc mạc gắn liền đời sống sông nước phương Nam.',
    foundingYearEstimate: 1860,
    latitude: 10.9024,
    longitude: 106.6978,
    coverImageUrl: VIETNAM_VILLAGE_IMAGES.LAI_THIEU
  }
];

// Danh sách sản phẩm tiêu biểu theo 12 làng nghề (SP1)
const VILLAGE_PRODUCTS: Record<string, string[]> = {
  'lang-gom-bat-trang': ['Bình hút lộc men rạn', 'Ấm chén tử sa men lam', 'Lục bình tứ quý'],
  'lang-lua-van-phuc': ['Khăn lụa tơ tằm vân mây', 'Áo dài lụa Vạn Phúc', 'Lụa the cung đình'],
  'lang-non-chuong': ['Nón quai thao 16 vành', 'Nón lá chằm cước thủ công', 'Nón chóp phong cảnh'],
  'lang-tranh-dong-ho': ['Tranh mộc bản Đám cưới chuột', 'Tranh Vinh hoa - Phú quý', 'Tranh Thầy đồ Cóc'],
  'lang-gom-chu-dau': ['Bình gốm Chu Đậu Tỳ Bà', 'Bình hoa lam men tro trấu', 'Đĩa cảnh thiên nga cổ'],
  'lang-may-tre-phu-vinh': ['Lẵng mây khảm hoa mai', 'Hộp mây tre đan mắt cáo', 'Tranh chân dung đan tre'],
  'lang-son-mai-ha-thai': ['Khay trà sơn mài cẩn trứng', 'Tranh sơn mài Chùa Một Cột', 'Bình sơn mài dát vàng'],
  'lang-dong-dai-bai': ['Đỉnh đồng chạm song long', 'Lư hương khảm tam khí', 'Tượng đồng nguyên khối'],
  'lang-tho-cam-mai-chau': ['Khăn thổ cẩm dệt tay', 'Tấm đệm ngồi hoa ban Thái', 'Túi đeo thổ cẩm quả trám'],
  'lang-non-bai-tho-hue': ['Nón bài thơ chùa Thiên Mụ', 'Nón bài thơ hoa sen Huế', 'Nón lá cỏ bàng mỹ nghệ'],
  'lang-gom-bau-truc': ['Bình gốm Chăm nung củi khói', 'Tượng Apsara đất nung', 'Tháp gốm văn hóa Champa'],
  'lang-gom-lai-thieu': ['Thố gốm vẽ gà trống Nam Bộ', 'Chậu kiểng men da lươn', 'Bình gốm gia dụng mộc mạc']
};

export interface CustomLocation {
  id: number;
  code?: string;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
  status: string;
  district?: string;
  rankingLevel?: string;
  functions?: string;
  imageUrl?: string;
}

// 20 Điểm di tích & di sản văn hóa số Thủ đô (DS001 - DS020)
export const FALLBACK_MAP_LOCATIONS: CustomLocation[] = [
  {
    id: 1001,
    code: 'DS001',
    title: 'Hoàng thành Thăng Long',
    category: 'HISTORICAL_SITE',
    district: 'Ba Đình',
    rankingLevel: 'Di sản thế giới UNESCO (2010)',
    description: 'Trung tâm quyền lực qua nhiều triều đại; quần thể khảo cổ và kiến trúc kinh thành Thăng Long nghìn năm văn hiến (Đoan Môn, Điện Kính Thiên, Hậu Lâu, Cột cờ).',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 21.0368,
    longitude: 105.8398,
    imageUrl: VIETNAM_VILLAGE_IMAGES.HOANG_THANH_THANG_LONG,
    status: 'ACTIVE'
  },
  {
    id: 1002,
    code: 'DS002',
    title: 'Văn Miếu - Quốc Tử Giám',
    category: 'HISTORICAL_SITE',
    district: 'Đống Đa',
    rankingLevel: 'Di tích quốc gia đặc biệt',
    description: 'Trường đại học đầu tiên của Việt Nam; nơi thờ Khổng Tử, vinh danh tiến sĩ với 82 tấm Bia Tiến sĩ triều Lê - Mạc được UNESCO công nhận là Di sản tư liệu thế giới.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 21.0293,
    longitude: 105.8361,
    imageUrl: VIETNAM_VILLAGE_IMAGES.VAN_MIEU_QUOC_TU_GIAM,
    status: 'ACTIVE'
  },
  {
    id: 1003,
    code: 'DS003',
    title: 'Chùa Một Cột (Diên Hựu Tự)',
    category: 'HISTORICAL_SITE',
    district: 'Ba Đình',
    rankingLevel: 'Di tích quốc gia đặc biệt',
    description: 'Kiến trúc chùa độc đáo hình đóa hoa sen vươn lên từ mặt hồ Linh Chiểu thời vua Lý Thái Tông (1049), biểu tượng ngàn năm văn hiến của Thủ đô.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Bản đồ số, Check-in, Quiz',
    latitude: 21.0358,
    longitude: 105.8335,
    imageUrl: VIETNAM_VILLAGE_IMAGES.CHUA_MOT_COT,
    status: 'ACTIVE'
  },
  {
    id: 1004,
    code: 'DS004',
    title: 'Cột cờ Hà Nội (Kỳ đài Hà Nội)',
    category: 'HISTORICAL_SITE',
    district: 'Ba Đình',
    rankingLevel: 'Di tích quốc gia',
    description: 'Kỳ đài kiên cố xây dựng năm 1812 dưới thời vua Gia Long, một trong số ít công trình kiến trúc thời Nguyễn còn nguyên vẹn trong khuôn viên Bảo tàng Lịch sử Quân sự.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Bản đồ số, Check-in, Quiz',
    latitude: 21.0325,
    longitude: 105.8399,
    imageUrl: VIETNAM_VILLAGE_IMAGES.COT_CO_HA_NOI,
    status: 'ACTIVE'
  },
  {
    id: 1005,
    code: 'DS005',
    title: 'Đền Ngọc Sơn - Hồ Hoàn Kiếm',
    category: 'HISTORICAL_SITE',
    district: 'Hoàn Kiếm',
    rankingLevel: 'Di tích quốc gia đặc biệt',
    description: 'Trái tim của Thủ đô gắn liền truyền thuyết vua Lê Lợi trả gươm báu cho Rùa Thần; cầu Thê Húc màu son đỏ, Tháp Bút, Đài Nghiên và Đắc Nguyệt Lâu cổ kính.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 21.0308,
    longitude: 105.8524,
    imageUrl: VIETNAM_VILLAGE_IMAGES.HO_HOAN_KIEM,
    status: 'ACTIVE'
  },
  {
    id: 1006,
    code: 'DS006',
    title: 'Di tích Lịch sử Nhà tù Hỏa Lò',
    category: 'HISTORICAL_SITE',
    district: 'Hoàn Kiếm',
    rankingLevel: 'Di tích lịch sử quốc gia',
    description: 'Chứng tích lịch sử kiên cường thời Pháp thuộc và kháng chiến; nơi giam giữ các chiến sĩ yêu nước và phi công Mỹ, được ví như tượng đài về ý chí quật cường.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện audio, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 21.0253,
    longitude: 105.8465,
    imageUrl: VIETNAM_VILLAGE_IMAGES.HOA_LO,
    status: 'ACTIVE'
  },
  {
    id: 1007,
    code: 'DS007',
    title: 'Nhà hát Lớn Hà Nội',
    category: 'ARCHITECTURE',
    district: 'Hoàn Kiếm',
    rankingLevel: 'Di tích kiến trúc nghệ thuật quốc gia',
    description: 'Kiệt tác kiến trúc Tân cổ điển Pháp khánh thành năm 1911 lấy cảm hứng từ Nhà hát Opéra Garnier Paris; trung tâm biểu diễn nghệ thuật hàn lâm và diễn ra nhiều sự kiện lịch sử trọng đại.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Bản đồ số, Check-in, Quiz',
    latitude: 21.0242,
    longitude: 105.8576,
    imageUrl: VIETNAM_VILLAGE_IMAGES.NHA_HAT_LON,
    status: 'ACTIVE'
  },
  {
    id: 1008,
    code: 'DS008',
    title: 'Cầu Long Biên',
    category: 'ARCHITECTURE',
    district: 'Hoàn Kiếm - Long Biên',
    rankingLevel: 'Di tích lịch sử - kiến trúc',
    description: '"Chứng nhân lịch sử" vắt qua 3 thế kỷ bên dòng sông Hồng; cây cầu thép kiên cường do công ty Pháp Daydé & Pillé thi công (1898–1902) gắn bó với ký ức bao thế hệ người Hà Nội.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 21.0428,
    longitude: 105.8557,
    imageUrl: VIETNAM_VILLAGE_IMAGES.CAU_LONG_BIEN,
    status: 'ACTIVE'
  },
  {
    id: 1009,
    code: 'DS009',
    title: 'Chợ Đồng Xuân',
    category: 'OLD_QUARTER',
    district: 'Hoàn Kiếm',
    rankingLevel: 'Di sản văn hóa thương mại phố cổ',
    description: 'Chợ đầu mối sầm uất lâu đời nhất Thủ đô từ năm 1889; cửa ngõ giao thương trung tâm và biểu tượng sinh hoạt văn hóa thương mại của 36 phố phường Hà Nội.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Bản đồ số, Check-in, Quiz',
    latitude: 21.0378,
    longitude: 105.8497,
    imageUrl: VIETNAM_VILLAGE_IMAGES.CHO_DONG_XUAN,
    status: 'ACTIVE'
  },
  {
    id: 1010,
    code: 'DS010',
    title: 'Nhà Cổ 87 Mã Mây',
    category: 'OLD_QUARTER',
    district: 'Hoàn Kiếm',
    rankingLevel: 'Di tích kiến trúc phố cổ',
    description: 'Ngôi nhà ống truyền thống cuối thế kỷ XIX bảo tồn nguyên vẹn cấu trúc giếng trời đón nắng gió, đồ nội thất gỗ mộc và nếp sống sinh hoạt thanh lịch của thị dân Hà Nội xưa.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 21.0353,
    longitude: 105.8522,
    imageUrl: VIETNAM_VILLAGE_IMAGES.NHA_CO_MA_MAY,
    status: 'ACTIVE'
  },
  {
    id: 1011,
    code: 'DS011',
    title: 'Không Gian Di Sản Làng Gốm Bát Tràng',
    category: 'CRAFT_VILLAGE',
    district: 'Gia Lâm',
    rankingLevel: 'Di sản văn hóa phi vật thể quốc gia',
    description: 'Nôi gốm men rạn, men lam hơn 700 năm bên sông Hồng với Trung tâm Tinh hoa Làng nghề Việt (Bảo tàng gốm Bát Tràng) và các lò bầu cổ kính.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 20.9781,
    longitude: 105.9125,
    imageUrl: VIETNAM_VILLAGE_IMAGES.BAT_TRANG,
    status: 'ACTIVE'
  },
  {
    id: 1012,
    code: 'DS012',
    title: 'Phố Di Sản Làng Lụa Vạn Phúc',
    category: 'CRAFT_VILLAGE',
    district: 'Hà Đông',
    rankingLevel: 'Di sản văn hóa phi vật thể quốc gia',
    description: 'Nghề dệt lụa tơ tằm cổ xưa nhất Việt Nam với con đường ô rực rỡ sắc màu, dòng lụa Vân tinh tế từng được triều đình nhà Nguyễn chọn may long bào hoàng gia.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Bản đồ số, Check-in, Quiz',
    latitude: 20.9792,
    longitude: 105.7728,
    imageUrl: VIETNAM_VILLAGE_IMAGES.VAN_PHUC,
    status: 'ACTIVE'
  },
  {
    id: 1013,
    code: 'DS013',
    title: 'Không Gian Làng Nón Chuông',
    category: 'CRAFT_VILLAGE',
    district: 'Thanh Oai',
    rankingLevel: 'Di sản nghề thủ công truyền thống',
    description: 'Làng nghề làm nón lá truyền thống hàng trăm năm với phiên chợ nón mờ sáng ven đê sông Đáy, lưu giữ kỹ nghệ làm nón quai thao 16 vành độc bản.',
    functions: 'QR định danh, Hồ sơ số 3D, Kể chuyện, Xưa & Nay, Bản đồ số, Check-in, Quiz',
    latitude: 20.8521,
    longitude: 105.7612,
    imageUrl: VIETNAM_VILLAGE_IMAGES.LANG_CHUONG,
    status: 'ACTIVE'
  },
  {
    id: 1014,
    code: 'DS014',
    title: 'Văn Hóa Ẩm Thực Phở Hà Nội',
    category: 'CULINARY',
    district: 'Toàn thành phố',
    rankingLevel: 'Di sản văn hóa phi vật thể quốc gia',
    description: 'Món ăn biểu tượng quốc hồn quốc túy của Việt Nam; nước dùng ninh xương thảo quả hồi quế thanh ngọt đậm đà, bánh phở tươi dẻo và thịt bò tươi ngon.',
    functions: 'QR định danh, Hồ sơ số, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in',
    latitude: 21.0335,
    longitude: 105.8475,
    imageUrl: HERITAGE_IMAGE_PATH.CULINARY_PHO,
    status: 'ACTIVE'
  },
  {
    id: 1015,
    code: 'DS015',
    title: 'Văn Hóa Ẩm Thực Bún Chả Hà Nội',
    category: 'CULINARY',
    district: 'Toàn thành phố',
    rankingLevel: 'Di sản ẩm thực đặc sắc',
    description: 'Ẩm thực đường phố trứ danh với chả miếng và chả viên nướng than hoa thơm nức mũi, ăn kèm bún sợi trắng, rau sống tươi mát và nước chấm chua ngọt đu đủ giòn sần sật.',
    functions: 'QR định danh, Hồ sơ số, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in',
    latitude: 21.0345,
    longitude: 105.8488,
    imageUrl: HERITAGE_IMAGE_PATH.CULINARY_BUN_CHA,
    status: 'ACTIVE'
  },
  {
    id: 1016,
    code: 'DS016',
    title: 'Cốm Làng Vòng',
    category: 'CULINARY',
    district: 'Cầu Giấy',
    rankingLevel: 'Di sản ẩm thực đặc sản Thủ đô',
    description: 'Hạt ngọc xanh mùa thu đất kinh kỳ làm từ lúa nếp cái hoa vàng non giã cối tay, gói trong hai lớp lá ráy giữ ẩm và lá sen ngát hương thơm mùa thu.',
    functions: 'QR định danh, Hồ sơ số, Kể chuyện, Xưa & Nay, Bản đồ số, Check-in, Quiz',
    latitude: 21.0354,
    longitude: 105.7891,
    imageUrl: HERITAGE_IMAGE_PATH.CULINARY_COM_LANG_VONG,
    status: 'ACTIVE'
  },
  {
    id: 1017,
    code: 'DS017',
    title: 'Nghệ Thuật Ca Trù',
    category: 'INTANGIBLE_HERITAGE',
    district: 'Hoàn Kiếm',
    rankingLevel: 'Di sản UNESCO cần bảo vệ khẩn cấp (2009)',
    description: 'Loại hình âm nhạc thính phòng bác học cổ truyền kết hợp giữa giọng hát ngân rung của đào nương, nhịp gõ phách giòn giã, tiếng đàn đáy trầm đục và tiếng trống chầu tao nhã.',
    functions: 'QR định danh, Hồ sơ số, Kể chuyện audio, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in',
    latitude: 21.0348,
    longitude: 105.8519,
    imageUrl: HERITAGE_IMAGE_PATH.PERFORMANCE_CA_TRU,
    status: 'ACTIVE'
  },
  {
    id: 1018,
    code: 'DS018',
    title: 'Nghệ Thuật Múa Rối Nước Thăng Long',
    category: 'INTANGIBLE_HERITAGE',
    district: 'Hoàn Kiếm',
    rankingLevel: 'Di sản văn hóa phi vật thể quốc gia',
    description: 'Nghệ thuật trình diễn dân gian độc nhất vô nhị sinh ra từ nền văn minh lúa nước; các con rối gỗ sung ngâm nước chuyển động khéo léo sau màn sáo trên mặt hồ thủy đình.',
    functions: 'QR định danh, Hồ sơ số, Kể chuyện, Xưa & Nay, Bản đồ số, Check-in, Quiz',
    latitude: 21.0317,
    longitude: 105.8532,
    imageUrl: HERITAGE_IMAGE_PATH.PERFORMANCE_MUA_ROI_NUOC,
    status: 'ACTIVE'
  },
  {
    id: 1019,
    code: 'DS019',
    title: 'Lễ Hội Gióng Đền Phù Đổng',
    category: 'FESTIVAL',
    district: 'Gia Lâm',
    rankingLevel: 'Di sản văn hóa phi vật thể nhân loại (UNESCO 2010)',
    description: '"Một kịch trường dân gian vĩ đại" mô phỏng lại cuộc kháng chiến chống giặc Ân của Phù Đổng Thiên Vương, với các điệu múa cờ, rước kiệu thiêng liêng thể hiện khát vọng hòa bình.',
    functions: 'QR định danh, Hồ sơ số, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 21.0458,
    longitude: 105.9528,
    imageUrl: HERITAGE_IMAGE_PATH.MONUMENT_PHU_DONG,
    status: 'ACTIVE'
  },
  {
    id: 1020,
    code: 'DS020',
    title: 'Danh Nhân Văn Hóa Chu Văn An',
    category: 'HISTORICAL_SITE',
    district: 'Thanh Trì - Đống Đa',
    rankingLevel: 'Danh nhân văn hóa thế giới (UNESCO 2019)',
    description: '"Vạn thế sư biểu" - Người thầy mẫu mực muôn đời của dân tộc Việt Nam, dâng Thất trảm sớ trừ nịnh thần thời Trần, được phụng thờ trang nghiêm tại Văn Miếu - Quốc Tử Giám.',
    functions: 'QR định danh, Hồ sơ số, Kể chuyện, Xưa & Nay, Trợ lý AI, Bản đồ số, Check-in, Quiz',
    latitude: 20.9632,
    longitude: 105.8194,
    imageUrl: HERITAGE_IMAGE_PATH.MONUMENT_CHU_VAN_AN,
    status: 'ACTIVE'
  }
];

type CraftVillageEntry = CraftVillage & { addressLine?: string };

interface MapWindowActions extends Window {
  editVillageModal?: (villageId: number) => void;
  createNewVillageAtCoords?: (lat: number, lng: number) => void;
}

const POPUP_PIN_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>';

const POPUP_AWARD_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>';

interface HeritageMapPageProps {
  onNavigateCatalog?: (villageSlug?: string) => void;
}

export const HeritageMapPage: React.FC<HeritageMapPageProps> = ({ onNavigateCatalog }) => {
  const { t } = useTranslation('discovery');
  const navigate = useNavigate();
  const formRef = useRef<HTMLFormElement>(null);
  const editNameId = useId();
  const editProvinceId = useId();
  const editRegionId = useId();
  const editYearId = useId();
  const editAddressId = useId();
  const editHistoryId = useId();
  const editProductsId = useId();
  const editCoverId = useId();

  const currentUserRole = useAuthStore((state) => state.user?.role);
  const normalizedRole = currentUserRole?.replace(/^ROLE_/, '');
  const canEditMap = normalizedRole === 'VILLAGE_ADMIN' || normalizedRole === 'SUPER_ADMIN';
  const [villages, setVillages] = useState<CraftVillageEntry[]>(FALLBACK_VILLAGES);
  const [selectedVillage, setSelectedVillage] = useState<CraftVillageEntry>(FALLBACK_VILLAGES[0]);
  const [villageProductsMap, setVillageProductsMap] = useState<Record<string, string[]>>(VILLAGE_PRODUCTS);
  const [mapLocations, setMapLocations] = useState<CustomLocation[]>(FALLBACK_MAP_LOCATIONS);

  const [activeRegion, setActiveRegion] = useState<string>('ALL');
  const [searchKeyword, setSearchKeyword] = useState<string>('');
  const [isDataModalOpen, setIsDataModalOpen] = useState<boolean>(false);
  const [isProposeModalOpen, setIsProposeModalOpen] = useState<boolean>(false);
  const [showGestureTooltip, setShowGestureTooltip] = useState<boolean>(false);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  const [isEditVillageModalOpen, setIsEditVillageModalOpen] = useState(false);
  const [isNewVillageEntry, setIsNewVillageEntry] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    province: '',
    region: 'Bac_Bo',
    historicalSummary: '',
    addressLine: '',
    foundingYearEstimate: '1352',
    latitude: '20.9781',
    longitude: '105.9125',
    products: '',
    coverImageUrl: '',
  });
  const [editFormError, setEditFormError] = useState<string | null>(null);
  const [isFormDirty, setIsFormDirty] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Record<number, L.Marker>>({});
  const locationMarkersRef = useRef<L.Marker[]>([]);
  const userLocationMarkerRef = useRef<L.CircleMarker | null>(null);

  const handleOpenEditVillage = (village: CraftVillageEntry, isNew = false) => {
    setIsNewVillageEntry(isNew);
    setEditFormError(null);
    setIsFormDirty(false);

    const prods = villageProductsMap[village.slug] || ['Sản phẩm thủ công truyền thống'];
    const adminAddress =
      village.addressLine ||
      (village.province === 'Hà Nội' && village.name.includes('Bát Tràng')
        ? 'Xã Bát Tràng, Huyện Gia Lâm, Hà Nội'
        : village.name.includes('Vạn Phúc')
          ? 'Phường Vạn Phúc, Quận Hà Đông, Hà Nội'
          : `${village.name}, ${village.province}`);

    setEditForm({
      name: isNew ? '' : village.name,
      province: village.province || 'Hà Nội',
      region: village.region || 'Bac_Bo',
      historicalSummary: isNew ? '' : village.historicalSummary || '',
      addressLine: adminAddress,
      foundingYearEstimate: String(village.foundingYearEstimate || 1352),
      latitude: String(village.latitude || 20.9781),
      longitude: String(village.longitude || 105.9125),
      products: isNew ? 'Gốm sứ, Đồ thủ công' : prods.join(', '),
      coverImageUrl: isNew ? VIETNAM_VILLAGE_IMAGES.BAT_TRANG : village.coverImageUrl || '',
    });

    setIsEditVillageModalOpen(true);
  };

  const handleSaveVillage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setEditFormError(null);

    const name = editForm.name.trim();
    if (!name) {
      setEditFormError(t('map.editModal.errName'));
      return;
    }

    const lat = parseFloat(editForm.latitude);
    const lng = parseFloat(editForm.longitude);
    if (Number.isNaN(lat) || lat < -90 || lat > 90) {
      setEditFormError(t('map.editModal.errLat'));
      return;
    }
    if (Number.isNaN(lng) || lng < -180 || lng > 180) {
      setEditFormError(t('map.editModal.errLng'));
      return;
    }

    const foundingYear = parseInt(editForm.foundingYearEstimate, 10);
    if (Number.isNaN(foundingYear) || foundingYear < 0 || foundingYear > 2026) {
      setEditFormError(t('map.editModal.errYear'));
      return;
    }

    const slug = isNewVillageEntry
      ? name
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]/g, '-')
      : selectedVillage.slug;

    const newVillageData: CraftVillageEntry = {
      id: isNewVillageEntry ? Date.now() : selectedVillage.id,
      name,
      slug,
      province: editForm.province.trim(),
      region: editForm.region,
      historicalSummary: editForm.historicalSummary.trim(),
      foundingYearEstimate: foundingYear,
      latitude: lat,
      longitude: lng,
      coverImageUrl: editForm.coverImageUrl.trim() || VIETNAM_VILLAGE_IMAGES.BAT_TRANG,
      addressLine: editForm.addressLine.trim(),
    };

    const prodList = editForm.products
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    setVillageProductsMap((prev) => ({
      ...prev,
      [slug]: prodList.length > 0 ? prodList : ['Tác phẩm di sản thủ công'],
    }));

    if (isNewVillageEntry) {
      setVillages((prev) => [newVillageData, ...prev]);
      setSelectedVillage(newVillageData);
      toast.success(t('map.editModal.toastCreated'));
    } else {
      setVillages((prev) => prev.map((v) => (v.id === newVillageData.id ? newVillageData : v)));
      setSelectedVillage(newVillageData);
      toast.success(t('map.editModal.toastUpdated'));
    }

    if (mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([lat, lng], 13, { duration: 1.2 });
    }

    setIsFormDirty(false);
    setIsEditVillageModalOpen(false);
  };

  const loadVillages = () => {
    fetchVillages()
      .then((data) => {
        if (data && data.length > 0) {
          setVillages(data);
          setSelectedVillage(data[0]);
        }
      })
      .catch(() => {
        setVillages(FALLBACK_VILLAGES);
      });
  };

  const loadMapLocations = () => {
    apiClient
      .get<unknown, { data?: CustomLocation[] }>('/map/locations')
      .then((res) => {
        if (res?.data && Array.isArray(res.data) && res.data.length > 0) {
          setMapLocations(res.data);
        } else {
          setMapLocations(FALLBACK_MAP_LOCATIONS);
        }
      })
      .catch(() => {
        setMapLocations(FALLBACK_MAP_LOCATIONS);
      });
  };

  useEffect(() => {
    loadVillages();
    loadMapLocations();
  }, []);

  // 2. Khởi tạo Bản Đồ Tương Tác Leaflet (Google Maps & Vệ Tinh & OpenStreetMap)
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return; // Chỉ khởi tạo 1 lần

    // Khởi tạo bản đồ trung tâm Việt Nam
    const map = L.map(mapContainerRef.current, {
      center: [16.0042, 107.5], // Giữa Việt Nam
      zoom: 6,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: true,
      wheelDebounceTime: 40,
      wheelPxPerZoomLevel: 60
    });

    // Cấu hình cử chỉ Gesture Handling trên màn hình cảm ứng di động (Rule 2)
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouchDevice) {
      map.dragging.disable(); // Mặc định khóa 1 ngón để cuộn trang mượt mà không kẹt bản đồ
    }

    const container = mapContainerRef.current;
    let gestureTimer: number | null = null;

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        map.dragging.disable();
        setShowGestureTooltip(true);
        if (gestureTimer) window.clearTimeout(gestureTimer);
        gestureTimer = window.setTimeout(() => setShowGestureTooltip(false), 1800);
      } else if (e.touches.length >= 2) {
        map.dragging.enable();
        setShowGestureTooltip(false);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (e.touches.length < 2) {
        map.dragging.disable();
      }
    };

    container.addEventListener('touchstart', handleTouchStart, { passive: true });
    container.addEventListener('touchend', handleTouchEnd, { passive: true });

    // Gọi invalidateSize sau khi DOM sẵn sàng để render chuẩn tọa độ
    setTimeout(() => {
      map.invalidateSize();
    }, 250);

    // Thêm nút Zoom ở góc dưới bên trái
    L.control.zoom({ position: 'bottomleft' }).addTo(map);

    // Các lớp bản đồ nền - Sử dụng Google Maps làm mặc định
    const googleRoadmapLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
      attribution: '&copy; Google Maps',
      maxZoom: 20
    }).addTo(map);

    const googleHybridLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}', {
      attribution: '&copy; Google Maps Satellite',
      maxZoom: 20
    });

    const googleTerrainLayer = L.tileLayer('https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}', {
      attribution: '&copy; Google Maps Terrain',
      maxZoom: 20
    });

    const osmLayer = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    });

    const baseMaps = {
      'Bản đồ Google Maps': googleRoadmapLayer,
      'Google Vệ tinh (Hybrid)': googleHybridLayer,
      'Google Địa hình (Terrain)': googleTerrainLayer,
      'Bản đồ OpenStreetMap': osmLayer
    };

    L.control.layers(baseMaps, undefined, { position: 'topright' }).addTo(map);

    // Click vào bất kỳ vị trí nào trên bản đồ để xem tọa độ (và thêm điểm nếu có quyền Admin)
    map.on('click', (e: L.LeafletMouseEvent) => {
      const lat = e.latlng.lat;
      const lng = e.latlng.lng;
      const role = useAuthStore.getState().user?.role?.replace(/^ROLE_/, '');
      const isAdmin = role === 'VILLAGE_ADMIN' || role === 'SUPER_ADMIN';
      const clickPopupHtml = `
        <div style="font-family: 'Be Vietnam Pro', sans-serif; padding: 8px 12px; text-align: center; min-width: 220px; background: #FFFDF9;">
          <div style="font-size: 12px; font-weight: bold; color: #1A365D; margin-bottom: 4px;">
            Tọa độ GPS đã chọn
          </div>
          <div style="font-size: 12px; color: #5C5346; font-family: monospace; margin-bottom: 8px;">
            ${lat.toFixed(4)}, ${lng.toFixed(4)}
          </div>
          ${isAdmin ? `
          <button onclick="window.createNewVillageAtCoords(${lat}, ${lng})"
                  style="width: 100%; font-size: 12px; font-weight: bold; background: var(--color-primary); color: var(--color-ink-inverse); border: none; padding: 6px 10px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 4px;">
            <span>+ Nhập thông tin làng nghề tại đây</span>
          </button>
          ` : ''}
        </div>
      `;
      L.popup()
        .setLatLng(e.latlng)
        .setContent(clickPopupHtml)
        .openOn(map);
    });

    mapInstanceRef.current = map;

    return () => {
      container.removeEventListener('touchstart', handleTouchStart);
      container.removeEventListener('touchend', handleTouchEnd);
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Đăng ký các hàm toàn cục xử lý sự kiện click trên Popup HTML của Leaflet
  useEffect(() => {
    const win = window as MapWindowActions;
    win.editVillageModal = (villageId: number) => {
      const target = villages.find((item) => item.id === villageId);
      if (target) {
        setSelectedVillage(target);
        handleOpenEditVillage(target, false);
      }
    };

    win.createNewVillageAtCoords = (lat: number, lng: number) => {
      const draftVillage: CraftVillageEntry = {
        id: Date.now(),
        name: '',
        slug: 'lang-nghe-moi',
        region: 'Bac_Bo',
        province: 'Hà Nội',
        historicalSummary: '',
        foundingYearEstimate: 1500,
        latitude: lat,
        longitude: lng,
        coverImageUrl: VIETNAM_VILLAGE_IMAGES.BAT_TRANG,
      };
      handleOpenEditVillage(draftVillage, true);
    };

    return () => {
      delete win.editVillageModal;
      delete win.createNewVillageAtCoords;
    };
  }, [villages, villageProductsMap]);

  // 3. Cập nhật các Marker Làng nghề
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    Object.values(markersRef.current).forEach((m) => m.remove());
    markersRef.current = {};

    const customIcon = L.divIcon({
      className: 'custom-heritage-pin',
      html: `
        <div style="
          background-color: #8B1E1E;
          color: white;
          width: 34px;
          height: 34px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          display: flex;
          align-items: center;
          justify-content: center;
          border: 2px solid #F3D279;
          box-shadow: 0 4px 12px rgba(0,0,0,0.35);
          cursor: pointer;
        ">
          <div style="transform: rotate(45deg); font-size: 11px; font-weight: bold; font-family: sans-serif;">LN</div>
        </div>
      `,
      iconSize: [34, 34],
      iconAnchor: [17, 34],
      popupAnchor: [0, -34]
    });

    villages.forEach((v) => {
      const marker = L.marker([v.latitude, v.longitude], { icon: customIcon }).addTo(map);

      const regionName = v.region === 'Bac_Bo' ? 'Đồng Bằng Bắc Bộ' : v.region === 'Trung_Bo' ? 'Duyên Hải Miền Trung' : 'Nam Bộ';
      const age = v.foundingYearEstimate ? 2026 - v.foundingYearEstimate : 500;
      const products = (villageProductsMap[v.slug] || VILLAGE_PRODUCTS[v.slug] || ['Sản phẩm thủ công truyền thống']).slice(0, 3).join(', ');

      const popupHtml = `
        <div style="width: 290px; overflow: hidden; border-radius: 14px; font-family: 'Be Vietnam Pro', sans-serif; background: #FFFDF9;">
          ${v.coverImageUrl ? `
            <div style="position: relative; width: 100%; height: 120px; overflow: hidden; background: #F5EFE6;">
              <img src="${v.coverImageUrl}" alt="${v.name}" onerror="this.onerror=null;this.src='/images/heritage/fallback/heritage-category-fallbacks.svg';" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
              <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(20,42,74,0.55) 0%, transparent 60%);"></div>
              <span style="position: absolute; bottom: 8px; left: 8px; background: #8B1E1E; color: #FDFBF7; font-size: 12px; font-weight: bold; padding: 2px 8px; border-radius: 4px;">
                Di sản làng nghề
              </span>
            </div>
          ` : ''}
          <div style="padding: 12px 14px 14px 14px;">
            <h3 style="margin: 0; font-size: 15px; font-weight: bold; color: #1A365D; line-height: 1.25;">${v.name}</h3>
            <p style="margin: 3px 0 6px 0; font-size: 12px; color: #5C5346; display: flex; align-items: center; gap: 4px;">
              ${v.province}, ${regionName}
            </p>

            <div style="margin: 7px 0; padding: 8px 10px; background: #FDFBF7; border: 1px solid #E8DEC8; border-radius: 6px;">
              <div style="font-size: 12px; font-weight: bold; color: #8B1E1E;">
                Niên đại: Khởi lập ~${v.foundingYearEstimate} (Hơn ${age} năm)
              </div>
              <div style="font-size: 12px; color: #1F2937; margin-top: 3px; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                ${v.historicalSummary || 'Làng nghề di sản truyền thống tiêu biểu của dân tộc.'}
              </div>
            </div>

            <div style="margin: 6px 0 10px 0; font-size: 12px; color: #1F2937; line-height: 1.35;">
              <strong style="color: #1A365D;">Tác phẩm tiêu biểu:</strong> ${products}
            </div>

            <div style="display: flex; gap: 6px; margin-top: 10px;">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${v.latitude},${v.longitude}" 
                 target="_blank" 
                 rel="noreferrer"
                 style="flex: 1; text-align: center; font-size: 12px; font-weight: bold; background: #1A365D; color: #FDFBF7; padding: 7px 6px; border-radius: 6px; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 4px;">
                ${POPUP_PIN_SVG}
                <span>Chỉ đường GPS</span>
              </a>
              ${canEditMap ? `
              <button onclick="window.editVillageModal(${v.id})"
                      style="flex: 1; font-size: 12px; font-weight: bold; background: #8B1E1E; color: #FDFBF7; border: 1px solid #731818; padding: 7px 6px; border-radius: 6px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 4px;">
                <span>Sửa điểm này</span>
              </button>
              ` : ''}
            </div>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml, {
        maxWidth: 290,
        minWidth: 270,
        className: 'heritage-custom-popup'
      });

      marker.on('click', () => {
        setSelectedVillage(v);
        marker.openPopup();
      });

      markersRef.current[v.id] = marker;
    });
  }, [villages, villageProductsMap, canEditMap]);

  // 4. Render các điểm vệ tinh di sản phụ trợ (Workshops, Checkin spots, Di tích)
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    locationMarkersRef.current.forEach((m) => m.remove());
    locationMarkersRef.current = [];

    mapLocations.forEach((loc) => {
      let pinColor = '#059669';
      let pinCode = 'DS';
      let categoryLabel = 'ĐIỂM DI SẢN';

      if (loc.category === 'HISTORICAL_SITE') {
        pinColor = '#8B1E1E';
        pinCode = 'DT';
        categoryLabel = 'DI TÍCH LỊCH SỬ';
      } else if (loc.category === 'ARCHITECTURE') {
        pinColor = '#1A365D';
        pinCode = 'KT';
        categoryLabel = 'KIẾN TRÚC TIÊU BIỂU';
      } else if (loc.category === 'OLD_QUARTER') {
        pinColor = '#B7791F';
        pinCode = 'PC';
        categoryLabel = 'PHỐ CỔ HÀ NỘI';
      } else if (loc.category === 'CRAFT_VILLAGE') {
        pinColor = '#92400E';
        pinCode = 'LN';
        categoryLabel = 'LÀNG NGHỀ DI SẢN';
      } else if (loc.category === 'CULINARY') {
        pinColor = '#2C7A7B';
        pinCode = 'AT';
        categoryLabel = 'ẨM THỰC TRUYỀN THỐNG';
      } else if (loc.category === 'INTANGIBLE_HERITAGE') {
        pinColor = '#6B21A8';
        pinCode = 'PV';
        categoryLabel = 'DI SẢN PHI VẬT THỂ';
      } else if (loc.category === 'FESTIVAL') {
        pinColor = '#C53030';
        pinCode = 'LH';
        categoryLabel = 'LỄ HỘI DÂN GIAN';
      } else if (loc.category === 'WORKSHOP') {
        pinColor = '#1A365D';
        pinCode = 'XN';
        categoryLabel = 'XƯỞNG NGHỆ NHÂN';
      }

      const locIcon = L.divIcon({
        className: 'custom-sublocation-pin',
        html: `
          <div style="
            background-color: ${pinColor};
            color: #FDFBF7;
            width: 34px;
            height: 34px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid #FDFBF7;
            box-shadow: 0 4px 10px rgba(28,45,55,0.3);
            cursor: pointer;
          ">
            <div style="transform: rotate(45deg); font-size: 12px; font-weight: bold; font-family: 'Be Vietnam Pro', sans-serif;">${pinCode}</div>
          </div>
        `,
        iconSize: [34, 34],
        iconAnchor: [17, 34],
        popupAnchor: [0, -34]
      });

      const locMarker = L.marker([loc.latitude, loc.longitude], { icon: locIcon }).addTo(map);

      const locPopupHtml = `
        <div style="width: 290px; overflow: hidden; border-radius: 12px; font-family: 'Be Vietnam Pro', sans-serif; background: #FFFDF9;">
          ${loc.imageUrl ? `
            <div style="position: relative; width: 100%; height: 120px; overflow: hidden; background: #F5EFE6;">
              <img src="${loc.imageUrl}" alt="${loc.title}" onerror="this.onerror=null;this.src='/images/heritage/fallback/heritage-category-fallbacks.svg';" style="width: 100%; height: 100%; object-fit: cover; display: block;" />
              <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(20,42,74,0.55) 0%, transparent 60%);"></div>
              <span style="position: absolute; bottom: 8px; left: 8px; background: ${pinColor}; color: #FDFBF7; font-size: 12px; font-weight: bold; padding: 2px 8px; border-radius: 4px;">
                ${categoryLabel}
              </span>
            </div>
          ` : `
            <div style="padding: 10px 14px 0 14px;">
              <span style="background: ${pinColor}; color: #FDFBF7; font-size: 12px; font-weight: bold; padding: 2px 8px; border-radius: 4px;">
                ${categoryLabel}
              </span>
            </div>
          `}
          <div style="padding: 12px 14px 14px 14px;">
            <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 4px;">
              <h4 style="margin: 0; font-size: 14px; font-weight: bold; color: #1A365D; line-height: 1.3;">${loc.title}</h4>
              ${loc.code ? `<span style="font-size: 12px; font-family: monospace; font-weight: bold; color: #5C5346; background: #F5EFE6; padding: 1px 5px; border-radius: 3px;">${loc.code}</span>` : ''}
            </div>
            
            ${loc.district ? `
              <p style="margin: 3px 0 6px 0; font-size: 12px; color: #5C5346; display: flex; align-items: center; gap: 4px;">
                ${POPUP_PIN_SVG}
                <span>${loc.district}, Hà Nội</span>
              </p>
            ` : ''}

            ${loc.rankingLevel ? `
              <div style="margin: 6px 0; font-size: 12px; font-weight: bold; color: ${pinColor}; background: #FBF9F5; padding: 4px 8px; border-radius: 4px; border: 1px solid #E8DEC8; display: flex; align-items: center; gap: 4px;">
                ${POPUP_AWARD_SVG}
                <span>${loc.rankingLevel}</span>
              </div>
            ` : ''}

            <p style="margin: 6px 0; font-size: 12px; color: #1F2937; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
              ${loc.description || ''}
            </p>

            ${loc.functions ? `
              <div style="margin: 6px 0 10px 0; font-size: 12px; color: #5C5346; background: #F5EFE6; padding: 4px 6px; border-radius: 4px; border: 1px solid #E8DEC8;">
                <strong style="color: #1A365D;">Tính năng số:</strong> ${loc.functions}
              </div>
            ` : ''}

            <div style="display: flex; gap: 6px; margin-top: 8px;">
              <a href="https://www.google.com/maps/dir/?api=1&destination=${loc.latitude},${loc.longitude}" 
                 target="_blank" 
                 rel="noreferrer"
                 style="flex: 1; text-align: center; font-size: 12px; font-weight: bold; background: #1A365D; color: #FDFBF7; padding: 6px 8px; border-radius: 6px; text-decoration: none; display: flex; align-items: center; justify-content: center; gap: 4px;">
                ${POPUP_PIN_SVG}
                <span>Dẫn đường GPS</span>
              </a>
            </div>
          </div>
        </div>
      `;

      locMarker.bindPopup(locPopupHtml, { maxWidth: 300, minWidth: 260, className: 'heritage-custom-popup' });
      locationMarkersRef.current.push(locMarker);
    });
  }, [mapLocations]);

  // 5. Tính năng "Vị trí của tôi" (GPS Locator)
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      Modal.warning({
        title: 'BHTT',
        zIndex: 10010,
        okButtonProps: {
          style: {
            backgroundColor: 'var(--color-primary)',
            borderColor: 'var(--color-primary)',
            color: 'var(--color-ink-inverse)',
          },
        },
        content: t('map.gpsUnsupported'),
      });
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        const { latitude, longitude, accuracy } = pos.coords;
        const map = mapInstanceRef.current;
        if (map) {
          map.flyTo([latitude, longitude], 15, { duration: 1.5 });

          if (userLocationMarkerRef.current) {
            userLocationMarkerRef.current.remove();
          }

          userLocationMarkerRef.current = L.circleMarker([latitude, longitude], {
            radius: 9,
            fillColor: '#1A365D',
            color: '#FDFBF7',
            weight: 3,
            opacity: 1,
            fillOpacity: 0.95,
          }).addTo(map);

          userLocationMarkerRef.current
            .bindPopup(
              `
            <div style="font-family: 'Be Vietnam Pro', sans-serif; padding: 6px; background: #FFFDF9;">
              <b style="color: #1A365D; font-size: 13px; display: flex; align-items: center; gap: 4px;">${POPUP_PIN_SVG}<span>Vị trí hiện tại của bạn</span></b>
              <p style="margin: 2px 0 0 0; font-size: 12px; color: #5C5346;">Độ chính xác: ±${Math.round(accuracy)}m</p>
            </div>
          `
            )
            .openPopup();
        }
      },
      (err) => {
        setIsLocating(false);
        Modal.error({
          title: 'BHTT',
          zIndex: 10010,
          okButtonProps: {
            style: {
              backgroundColor: 'var(--color-primary)',
              borderColor: 'var(--color-primary)',
              color: 'var(--color-ink-inverse)',
            },
          },
          content: t('map.gpsError', { message: err.message }),
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // 6. Khi chọn một làng nghề từ cột trái -> Bản đồ tự động FlyTo
  const handleSelectVillage = (village: CraftVillageEntry) => {
    setSelectedVillage(village);
    const map = mapInstanceRef.current;
    if (map) {
      map.flyTo([village.latitude, village.longitude], 14, {
        duration: 1.2,
      });
      window.setTimeout(() => {
        const marker = markersRef.current[village.id];
        if (marker) {
          marker.openPopup();
        }
      }, 400);
    }
  };

  // 7. Bộ lọc vùng miền
  const REGION_TABS = [
    { key: 'ALL', label: t('map.regions.ALL') },
    { key: 'Bac_Bo', label: t('map.regions.Bac_Bo') },
    { key: 'Trung_Bo', label: t('map.regions.Trung_Bo') },
    { key: 'Tay_Nguyen', label: t('map.regions.Tay_Nguyen') },
    { key: 'Nam_Bo', label: t('map.regions.Nam_Bo') },
  ];

  const filteredVillages = villages.filter((v) => {
    const matchRegion = activeRegion === 'ALL' || v.region === activeRegion;
    const matchKeyword =
      !searchKeyword.trim() ||
      v.name.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      v.province.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      v.historicalSummary.toLowerCase().includes(searchKeyword.toLowerCase());
    return matchRegion && matchKeyword;
  });

  const getRegionDisplayName = (regionCode: string) => {
    if (regionCode === 'Bac_Bo') return t('map.regionNames.Bac_Bo');
    if (regionCode === 'Trung_Bo') return t('map.regionNames.Trung_Bo');
    if (regionCode === 'Tay_Nguyen') return t('map.regionNames.Tay_Nguyen');
    return t('map.regionNames.Nam_Bo');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6 font-sans">
      {/* Header Bản Đồ Số */}
      <div className="space-y-4 pb-4 border-b border-heritage-border">
        <div>
          <span className="text-xs text-heritage-terracotta font-bold font-sans block">
            {t('map.eyebrow')}
          </span>
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-heritage-indigo mt-1">
            {t('map.heading')}
          </h1>
          <p className="text-sm text-heritage-subtext mt-1">{t('map.subtitle')}</p>
        </div>

        {/* Thanh công cụ: Nút Nhập Liệu / Người Dùng & Bộ Lọc Vùng Miền */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <CanAccess allowedRoles={['VILLAGE_ADMIN', 'SUPER_ADMIN']}>
              <button
                type="button"
                onClick={() => setIsDataModalOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-heritage-paper bg-heritage-red hover:bg-heritage-hoverRed transition-colors font-sans cursor-pointer"
                title={t('map.addEntryTitle')}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{t('map.addEntry')}</span>
              </button>
            </CanAccess>
            <button
              type="button"
              onClick={() => setIsProposeModalOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-heritage-indigo bg-heritage-celadon/10 hover:bg-heritage-celadon/20 transition-colors border border-heritage-celadon/40 font-sans cursor-pointer"
              title={t('map.proposeTitle')}
            >
              <MapPinned className="w-4 h-4 text-heritage-celadon" aria-hidden="true" />
              <span>{t('map.proposeLocation')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1 bg-heritage-surface p-1.5 rounded-xl border border-heritage-border">
            {REGION_TABS.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveRegion(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  activeRegion === tab.key
                    ? 'bg-heritage-indigo text-heritage-paper font-bold'
                    : 'text-heritage-subtext hover:text-heritage-indigo hover:bg-heritage-surfaceElevated'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Cột Trái (Danh Sách & Tìm Kiếm) - Cột Phải (Bản Đồ Rộng Rãi & Thẻ Chi Tiết) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* CỘT TRÁI: Tìm kiếm & Danh mục Làng nghề */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-heritage-surfaceElevated p-4 rounded-xl border border-heritage-border shadow-heritage-card space-y-2">
            <div className="relative">
              <Search className="w-4 h-4 text-heritage-subtext absolute left-3 top-3" aria-hidden="true" />
              <input
                type="text"
                placeholder={t('map.searchPlaceholder')}
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-heritage-border rounded-lg focus:outline-none focus:border-heritage-indigo text-heritage-indigo bg-heritage-paperWarm"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-heritage-subtext font-sans px-1 tabular-nums">
              <span>{t('map.showingCount', { filtered: filteredVillages.length, total: villages.length })}</span>
              {searchKeyword && (
                <button
                  type="button"
                  onClick={() => setSearchKeyword('')}
                  className="text-heritage-red hover:underline cursor-pointer"
                >
                  {t('map.clearSearch')}
                </button>
              )}
            </div>
          </div>

          {/* Danh Sách Làng Nghề */}
          <div className="space-y-3 max-h-[520px] lg:max-h-[580px] overflow-y-auto pr-1">
            {filteredVillages.length === 0 ? (
              <div className="p-8 bg-heritage-surfaceElevated rounded-xl border border-heritage-border text-center text-heritage-subtext text-xs">
                {t('map.emptySearch', { keyword: searchKeyword })}
              </div>
            ) : (
              filteredVillages.map((village) => {
                const isSelected = selectedVillage?.id === village.id;
                return (
                  <button
                    key={village.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectVillage(village)}
                    className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer flex items-center justify-between ${
                      isSelected
                        ? 'bg-heritage-surfaceElevated border-heritage-red ring-1 ring-heritage-red/30'
                        : 'bg-heritage-surfaceElevated/80 hover:bg-heritage-surfaceElevated border-heritage-border hover:border-heritage-bronze'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-heritage-red text-heritage-paper'
                            : 'bg-heritage-surface text-heritage-indigo'
                        }`}
                      >
                        <MapPin className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 block">
                        <span className="font-bold text-sm text-heritage-indigo leading-tight block">
                          {village.name}
                        </span>
                        <span className="text-xs text-heritage-subtext mt-0.5 block tabular-nums">
                          {village.province}, {t('map.foundedApprox', { year: village.foundingYearEstimate })}
                        </span>
                      </span>
                    </span>
                    <ChevronRight
                      className={`w-4 h-4 shrink-0 transition-transform motion-reduce:transition-none ${
                        isSelected ? 'text-heritage-red translate-x-1' : 'text-heritage-borderStrong'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* CỘT PHẢI: Bản Đồ Leaflet Tương Tác Kích Thước Lớn & Thẻ Thông Tin Chi Tiết */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. KHU VỰC BẢN ĐỒ TƯƠNG TÁC RỘNG RÃI */}
          <div className="relative h-[520px] lg:h-[580px] w-full rounded-xl overflow-hidden border border-heritage-border">
            <div ref={mapContainerRef} className="w-full h-full" />

            {/* Floating Map Overlay Info */}
            <div className="absolute top-3 left-3 z-[400] bg-heritage-paper px-4 py-2 rounded-full text-xs font-semibold text-heritage-indigo flex items-center gap-2">
              <Layers className="w-3.5 h-3.5 text-heritage-red shrink-0" aria-hidden="true" />
              <span>{t('map.overlayBanner')}</span>
            </div>

            {/* FAB: Nút Định vị GPS của tôi */}
            <button
              type="button"
              onClick={handleLocateMe}
              disabled={isLocating}
              className="absolute bottom-4 right-4 z-[400] flex items-center gap-2 bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper px-4 py-2.5 rounded-full transition-colors font-sans text-xs font-bold active:scale-95 cursor-pointer"
              title={t('map.locateTitle')}
            >
              <Crosshair
                className={`w-4 h-4 text-heritage-goldLight ${isLocating ? 'motion-safe:animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>{isLocating ? t('map.locating') : t('map.locateMe')}</span>
            </button>

            {/* Overlay Cử chỉ Gesture Handling Mobile (Rule 2) */}
            {showGestureTooltip && (
              <div className="absolute inset-0 z-[500] pointer-events-none flex items-center justify-center bg-heritage-indigo/45 transition-opacity">
                <div className="bg-heritage-surfaceElevated text-heritage-indigo px-4 py-3 rounded-lg flex items-center gap-2.5 text-xs font-bold font-sans">
                  <span>{t('map.gestureTooltip')}</span>
                </div>
              </div>
            )}
          </div>

          {/* 2. THẺ THÔNG TIN CHI TIẾT LÀNG NGHỀ ĐANG CHỌN */}
          {selectedVillage && (
            <div
              id="village-detail-card"
              className="bg-heritage-surfaceElevated rounded-2xl border border-heritage-border shadow-heritage-card p-6 md:p-8 space-y-6 scroll-mt-24"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-heritage-border">
                <div>
                  <span className="text-xs font-bold text-heritage-red block">
                    {selectedVillage.province}, {getRegionDisplayName(selectedVillage.region)}
                  </span>
                  <h2 className="text-2xl md:text-3xl font-heading font-bold text-heritage-indigo mt-0.5">
                    {selectedVillage.name}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-heritage-success/10 text-heritage-success text-xs font-semibold border border-heritage-success/30">
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('map.digitizedBadge')}</span>
                  </span>

                  <CanAccess allowedRoles={['VILLAGE_ADMIN', 'SUPER_ADMIN']}>
                    <button
                      type="button"
                      onClick={() => handleOpenEditVillage(selectedVillage, false)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper border border-heritage-bronze transition-colors cursor-pointer font-sans"
                      title={t('map.editInfo')}
                    >
                      <Edit3 className="w-3.5 h-3.5 text-heritage-goldLight" aria-hidden="true" />
                      <span>{t('map.editInfo')}</span>
                    </button>
                  </CanAccess>
                </div>
              </div>

              {/* Lịch sử lập làng */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-xs font-bold text-heritage-red">{t('map.historyHeading')}</h4>
                  <CanAccess allowedRoles={['VILLAGE_ADMIN', 'SUPER_ADMIN']}>
                    <button
                      type="button"
                      onClick={() => handleOpenEditVillage(selectedVillage, false)}
                      className="text-xs font-bold text-heritage-indigo hover:text-heritage-red flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" aria-hidden="true" />
                      <span>{t('map.editHistory')}</span>
                    </button>
                  </CanAccess>
                </div>
                <p className="text-sm text-heritage-ink leading-relaxed font-sans">
                  {selectedVillage.historicalSummary}
                </p>
              </div>

              {/* Địa chỉ thực tế & Chỉ đường Google Maps */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-heritage-paperWarm rounded-xl border border-heritage-border text-xs font-sans">
                <div className="space-y-1">
                  <span className="text-heritage-subtext block font-sans">{t('map.addressLabel')}</span>
                  <span className="font-bold text-heritage-indigo text-sm block">
                    {selectedVillage.addressLine ||
                      (selectedVillage.province === 'Hà Nội' && selectedVillage.name.includes('Bát Tràng')
                        ? 'Xã Bát Tràng, Huyện Gia Lâm, Hà Nội'
                        : selectedVillage.name.includes('Vạn Phúc')
                          ? 'Phường Vạn Phúc, Quận Hà Đông, Hà Nội'
                          : `${selectedVillage.name}, ${selectedVillage.province}`)}
                  </span>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${selectedVillage.latitude},${selectedVillage.longitude}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-heritage-red hover:underline font-bold mt-1"
                  >
                    <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t('map.directionsLink')}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                </div>

                <div className="space-y-1 tabular-nums">
                  <span className="text-heritage-subtext block font-sans">{t('map.foundingLabel')}</span>
                  <span className="font-bold text-sm text-heritage-indigo block">
                    {t('map.foundingValue', {
                      year: selectedVillage.foundingYearEstimate,
                      age: 2026 - selectedVillage.foundingYearEstimate,
                    })}
                  </span>
                  <span className="text-xs text-heritage-subtext font-mono block">
                    {t('map.gpsLabel', {
                      lat: selectedVillage.latitude.toFixed(4),
                      lng: selectedVillage.longitude.toFixed(4),
                    })}
                  </span>
                </div>
              </div>

              {/* Tag Sản phẩm tiêu biểu của làng */}
              {(villageProductsMap[selectedVillage.slug] || VILLAGE_PRODUCTS[selectedVillage.slug]) && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-heritage-subtext flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-heritage-indigo" aria-hidden="true" />
                      <span>{t('map.productsHeading')}</span>
                    </span>
                    <CanAccess allowedRoles={['VILLAGE_ADMIN', 'SUPER_ADMIN']}>
                      <button
                        type="button"
                        onClick={() => handleOpenEditVillage(selectedVillage, false)}
                        className="text-xs font-bold text-heritage-indigo hover:text-heritage-red flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Edit3 className="w-3 h-3" aria-hidden="true" />
                        <span>{t('map.editProducts')}</span>
                      </button>
                    </CanAccess>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(villageProductsMap[selectedVillage.slug] || VILLAGE_PRODUCTS[selectedVillage.slug] || []).map(
                      (prodName) => (
                        <span
                          key={prodName}
                          className="px-3 py-1 rounded-lg bg-heritage-paper text-heritage-indigo text-xs font-semibold border border-heritage-border"
                        >
                          {prodName}
                        </span>
                      )
                    )}
                  </div>
                </div>
              )}

              {/* Nút Call to Action */}
              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  variant="heritage"
                  className="gap-2"
                  onClick={() => {
                    if (onNavigateCatalog) {
                      onNavigateCatalog(selectedVillage?.slug);
                    } else if (selectedVillage?.slug) {
                      navigate(`/shop?village=${encodeURIComponent(selectedVillage.slug)}`);
                    } else {
                      navigate('/shop');
                    }
                  }}
                >
                  <Navigation className="w-4 h-4" aria-hidden="true" />
                  <span>{t('map.viewVillageProducts')}</span>
                </Button>
                <CanAccess allowedRoles={['VILLAGE_ADMIN', 'SUPER_ADMIN']}>
                  <Button
                    type="button"
                    variant="secondary"
                    className="gap-2"
                    onClick={() => handleOpenEditVillage(selectedVillage, false)}
                  >
                    <Edit3 className="w-4 h-4 text-heritage-red" aria-hidden="true" />
                    <span>{t('map.editVillageBtn')}</span>
                  </Button>
                </CanAccess>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Nhập Liệu & Chỉnh Sửa Thông Tin Làng Nghề */}
      <HeritageModal
        isOpen={isEditVillageModalOpen}
        onClose={() => setIsEditVillageModalOpen(false)}
        title={
          isNewVillageEntry
            ? t('map.editModal.newTitle')
            : t('map.editModal.editTitle', { name: selectedVillage?.name || '' })
        }
        subtitle={t('map.editModal.subtitle')}
        isDirty={isFormDirty}
        maxWidth="2xl"
        showFooter
        onSave={() => formRef.current?.requestSubmit()}
      >
        <form ref={formRef} onSubmit={handleSaveVillage} className="space-y-4 font-sans text-xs">
          {editFormError && (
            <div
              role="alert"
              className="p-3 bg-heritage-dangerTint border border-heritage-dangerBorder rounded-lg text-heritage-danger font-bold flex items-center gap-2"
            >
              <span>BHTT:</span>
              <span>{editFormError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor={editNameId} className="font-bold text-heritage-inkDark text-[13px] block">
                {t('map.editModal.nameLabel')}{' '}
                <span className="text-heritage-danger" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id={editNameId}
                type="text"
                required
                value={editForm.name}
                onChange={(e) => {
                  setEditForm({ ...editForm, name: e.target.value });
                  setIsFormDirty(true);
                }}
                placeholder={t('map.editModal.namePlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold focus:border-heritage-indigo text-[13px]"
                autoFocus
              />
            </div>

            <div className="space-y-1">
              <label htmlFor={editProvinceId} className="font-bold text-heritage-inkDark text-[13px] block">
                {t('map.editModal.provinceLabel')}{' '}
                <span className="text-heritage-danger" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id={editProvinceId}
                type="text"
                required
                value={editForm.province}
                onChange={(e) => {
                  setEditForm({ ...editForm, province: e.target.value });
                  setIsFormDirty(true);
                }}
                placeholder={t('map.editModal.provincePlaceholder')}
                className="w-full px-3.5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold text-[13px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor={editRegionId} className="font-bold text-heritage-inkDark text-[13px] block">
                {t('map.editModal.regionLabel')}{' '}
                <span className="text-heritage-danger" aria-hidden="true">
                  *
                </span>
              </label>
              <select
                id={editRegionId}
                value={editForm.region}
                onChange={(e) => {
                  setEditForm({ ...editForm, region: e.target.value });
                  setIsFormDirty(true);
                }}
                className="w-full px-3.5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold text-[13px]"
              >
                <option value="Bac_Bo">{t('map.regionNames.Bac_Bo')}</option>
                <option value="Trung_Bo">{t('map.regionNames.Trung_Bo')}</option>
                <option value="Tay_Nguyen">{t('map.regionNames.Tay_Nguyen')}</option>
                <option value="Nam_Bo">{t('map.regionNames.Nam_Bo')}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor={editYearId} className="font-bold text-heritage-inkDark text-[13px] block">
                {t('map.editModal.yearLabel')}{' '}
                <span className="text-heritage-danger" aria-hidden="true">
                  *
                </span>
              </label>
              <input
                id={editYearId}
                type="number"
                required
                value={editForm.foundingYearEstimate}
                onChange={(e) => {
                  setEditForm({ ...editForm, foundingYearEstimate: e.target.value });
                  setIsFormDirty(true);
                }}
                placeholder="1352"
                className="w-full px-3.5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold tabular-nums text-[13px]"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label htmlFor={editAddressId} className="font-bold text-heritage-inkDark text-[13px] block">
              {t('map.editModal.addressLabel')}
            </label>
            <input
              id={editAddressId}
              type="text"
              value={editForm.addressLine}
              onChange={(e) => {
                setEditForm({ ...editForm, addressLine: e.target.value });
                setIsFormDirty(true);
              }}
              placeholder={t('map.editModal.addressPlaceholder')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold text-[13px]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor={editHistoryId} className="font-bold text-heritage-inkDark text-[13px] block">
              {t('map.editModal.historyLabel')}{' '}
              <span className="text-heritage-danger" aria-hidden="true">
                *
              </span>
            </label>
            <textarea
              id={editHistoryId}
              rows={4}
              required
              value={editForm.historicalSummary}
              onChange={(e) => {
                setEditForm({ ...editForm, historicalSummary: e.target.value });
                setIsFormDirty(true);
              }}
              placeholder={t('map.editModal.historyPlaceholder')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold leading-relaxed text-[13px]"
            />
          </div>

          <MapCoordinatePicker
            latitude={editForm.latitude}
            longitude={editForm.longitude}
            onChange={(newLat, newLng) => {
              setEditForm((prev) => ({
                ...prev,
                latitude: String(newLat),
                longitude: String(newLng),
              }));
              setIsFormDirty(true);
            }}
            label={t('map.editModal.coordLabel')}
            helperText={t('map.editModal.coordHelper')}
          />

          <div className="space-y-1">
            <label htmlFor={editProductsId} className="font-bold text-heritage-inkDark text-[13px] block">
              {t('map.editModal.productsLabel')}
            </label>
            <input
              id={editProductsId}
              type="text"
              value={editForm.products}
              onChange={(e) => {
                setEditForm({ ...editForm, products: e.target.value });
                setIsFormDirty(true);
              }}
              placeholder={t('map.editModal.productsPlaceholder')}
              className="w-full px-3.5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold text-[13px]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor={editCoverId} className="font-bold text-heritage-inkDark text-[13px] block">
              {t('map.editModal.coverLabel')}
            </label>
            <input
              id={editCoverId}
              type="text"
              value={editForm.coverImageUrl}
              onChange={(e) => {
                setEditForm({ ...editForm, coverImageUrl: e.target.value });
                setIsFormDirty(true);
              }}
              placeholder="/images/vietnam-heritage/gom-su-bat-trang.jpg"
              className="w-full px-3.5 py-2.5 rounded-lg border border-heritage-border bg-heritage-surfaceElevated text-heritage-indigo font-semibold text-[13px]"
            />
          </div>
        </form>
      </HeritageModal>

      {/* Modal Nhập liệu Di sản */}
      <HeritageDataEntryModal
        isOpen={isDataModalOpen}
        onClose={() => setIsDataModalOpen(false)}
        onSuccess={() => {
          setIsDataModalOpen(false);
          loadVillages();
        }}
        villages={villages}
      />

      {/* Modal Đề xuất Điểm Di sản (Sprint 3) */}
      <ProposeLocationModal
        isOpen={isProposeModalOpen}
        onClose={() => setIsProposeModalOpen(false)}
        onSuccess={() => {
          setIsProposeModalOpen(false);
          loadMapLocations();
        }}
        initialLat={selectedVillage?.latitude}
        initialLng={selectedVillage?.longitude}
      />
    </div>
  );
};
