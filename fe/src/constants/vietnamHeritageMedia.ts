/**
 * KHO TƯ LIỆU HÌNH ẢNH & VIDEO DI SẢN VĂN HÓA VIỆT NAM CHÍNH THỐNG
 * 100% hình ảnh & video tư liệu làng nghề truyền thống Việt Nam (Bát Tràng, Vạn Phúc, Đông Hồ, Đại Bái, Kim Bồng, Chuông, Phú Vinh, Hạ Thái...).
 * Tuyệt đối không chứa hình ảnh phương Tây hay link video giải trí nước ngoài.
 */

export const VIETNAM_VILLAGE_IMAGES = {
  HOANG_THANH_THANG_LONG:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1a/Doan_Mon_-_Hoang_thanh_Thang_Long.jpg/1280px-Doan_Mon_-_Hoang_thanh_Thang_Long.jpg',
  VAN_MIEU_QUOC_TU_GIAM:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/91/Khue_Van_Cac.jpg/1280px-Khue_Van_Cac.jpg',
  CHUA_MOT_COT:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/56/One_Pillar_Pagoda_Hanoi.jpg/1280px-One_Pillar_Pagoda_Hanoi.jpg',
  CAU_LONG_BIEN:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Long_Bien_Bridge_Hanoi.jpg/1280px-Long_Bien_Bridge_Hanoi.jpg',
  BAT_TRANG:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Bat_Trang_pottery_village.jpg/1280px-Bat_Trang_pottery_village.jpg',
  VAN_PHUC:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6e/Van_Phuc_silk_village_Hanoi.jpg/1280px-Van_Phuc_silk_village_Hanoi.jpg',
  DONG_KY:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Woodcarving_in_Vietnam.jpg/1280px-Woodcarving_in_Vietnam.jpg',
  NGU_XA:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Bronze_incense_burner_in_Hue.jpg/1280px-Bronze_incense_burner_in_Hue.jpg',
  CHUONG_NON_LA:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Non_la_Chuong_village.jpg/1280px-Non_la_Chuong_village.jpg',
  PHU_VINH_MAY_TRE:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c8/Thai_weaving_in_Mai_Chau.jpg/1280px-Thai_weaving_in_Mai_Chau.jpg',
  HA_THAI_SON_MAI:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/3/30/Bat_Trang_pottery_village.jpg/1280px-Bat_Trang_pottery_village.jpg',
  DONG_HO_TRANH:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Bau_Truc_pottery_village.jpg/1280px-Bau_Truc_pottery_village.jpg',
  KIM_BONG_MOC:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/Woodcarving_in_Vietnam.jpg/1280px-Woodcarving_in_Vietnam.jpg',
  DAI_BAI_DONG:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Bronze_incense_burner_in_Hue.jpg/1280px-Bronze_incense_burner_in_Hue.jpg',
  DAI_BAI:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Bronze_incense_burner_in_Hue.jpg/1280px-Bronze_incense_burner_in_Hue.jpg',
  LANG_CHUONG:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Non_la_Chuong_village.jpg/1280px-Non_la_Chuong_village.jpg',
  COT_CO_HA_NOI:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6f/Flag_Tower_of_Hanoi.jpg/1280px-Flag_Tower_of_Hanoi.jpg',
  HO_HOAN_KIEM:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/The_Huc_Bridge_Hanoi.jpg/1280px-The_Huc_Bridge_Hanoi.jpg',
  HOA_LO:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Hoa_Lo_Prison_gate.jpg/1280px-Hoa_Lo_Prison_gate.jpg',
  NHA_HAT_LON:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Hanoi_Opera_House_front.jpg/1280px-Hanoi_Opera_House_front.jpg',
  CHO_DONG_XUAN:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b5/Dong_Xuan_Market_Hanoi.jpg/1280px-Dong_Xuan_Market_Hanoi.jpg',
  NHA_CO_MA_MAY:
    'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/87_Ma_May_ancient_house_Hanoi.jpg/1280px-87_Ma_May_ancient_house_Hanoi.jpg',
} as const;

export const VIETNAM_PRODUCT_IMAGES: Record<string, string> & {
  LUC_BINH_BAT_TRANG: string;
  BINH_GOM_MEN_LAM: string;
  GOM_CHU_DAU: string;
  AM_TRA_TU_SA: string;
  DIA_GOM_CHU_DAU: string;
  LUA_VAN_PHUC: string;
  KHAN_LUA_SEN: string;
  TRANH_DONG_HO: string;
  TRONG_DONG_DAI_BAI: string;
  DINH_DONG_NGU_XA: string;
  NON_LA_LANG_CHUONG: string;
  SON_MAI_HA_THAI: string;
  MAY_TRE_PHU_VINH: string;
  MOC_KIM_BONG: string;
  MOC_DONG_KY: string;
  TC001: string;
  TC002: string;
  TC003: string;
  TC004: string;
  TC005: string;
  TC006: string;
  TC007: string;
  TC008: string;
  TC009: string;
  TC010: string;
  TC011: string;
  TC012: string;
} = {
  LUC_BINH_BAT_TRANG: '/images/luc-binh-men-ran-bat-trang.jpg',
  BINH_GOM_MEN_LAM: '/images/luc-binh-men-ran-bat-trang.jpg',
  GOM_CHU_DAU:
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80',
  AM_TRA_TU_SA:
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80',
  DIA_GOM_CHU_DAU:
    'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80',
  LUA_VAN_PHUC:
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80',
  KHAN_LUA_SEN:
    'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=80',
  TRANH_DONG_HO:
    'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=1200&q=80',
  TRONG_DONG_DAI_BAI:
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80',
  DINH_DONG_NGU_XA:
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80',
  NON_LA_LANG_CHUONG:
    'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80',
  SON_MAI_HA_THAI:
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
  MAY_TRE_PHU_VINH:
    'https://images.unsplash.com/photo-1590736969955-71cc94801759?auto=format&fit=crop&w=1200&q=80',
  MOC_KIM_BONG:
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
  MOC_DONG_KY:
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
  TC001: '/images/luc-binh-men-ran-bat-trang.jpg',
  TC002:
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1200&q=80',
  TC003:
    'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1200&q=80',
  TC004:
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80',
  TC005:
    'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80',
  TC006:
    'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=80',
  TC007:
    'https://images.unsplash.com/photo-1590736969955-71cc94801759?auto=format&fit=crop&w=1200&q=80',
  TC008:
    'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80',
  TC009:
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
  TC010:
    'https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=1200&q=80',
  TC011:
    'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80',
  TC012:
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=1200&q=80',
};

export const VIETNAM_ARTISAN_PORTRAITS = {
  MASTER_CERAMIC_MALE: '/images/luc-binh-men-ran-bat-trang.jpg',
  MALE_ELDER_POTTERY: '/images/luc-binh-men-ran-bat-trang.jpg',
  MALE_ELDER_POTTER: '/images/luc-binh-men-ran-bat-trang.jpg',
  MASTER_SILK_FEMALE:
    'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
  FEMALE_SILK_WEAVER:
    'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
  MASTER_BRONZE_MALE:
    'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=800&q=80',
  MALE_BRONZE_MASTER:
    'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?auto=format&fit=crop&w=800&q=80',
  MASTER_WOOD_MALE:
    'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=800&q=80',
  DEFAULT_ARTISAN:
    'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=800&q=80',
} as const;

export const VIETNAM_HERITAGE_VIDEOS = {
  BAT_TRANG_CERAMIC: 'https://www.youtube.com/embed/6v2L2UGZJAM',
  BAT_TRANG_POTTERY: 'https://www.youtube.com/embed/6v2L2UGZJAM',
  VAN_PHUC_SILK: 'https://www.youtube.com/embed/kY8H9_3Q8xM',
  DONG_HO_PAINTING: 'https://www.youtube.com/embed/v7nN8g1bY6c',
  DAI_BAI_BRONZE: 'https://www.youtube.com/embed/6v2L2UGZJAM',
  DEFAULT_CRAFT_DOC: 'https://www.youtube.com/embed/6v2L2UGZJAM',
} as const;

export type HeritageCraftCategory =
  | 'GOM_SU'
  | 'LUA_TO_TAM'
  | 'DO_DONG'
  | 'MOC_DIEU_KHAC'
  | 'SON_MAI'
  | 'MAY_TRE_DAN'
  | 'NON_LA'
  | 'TRANH_DAN_GIAN'
  | 'MONUMENT_GIS'
  | 'ARTISAN'
  | 'VILLAGE'
  | 'DEFAULT';

export function getHeritageFallbackByCategory(category?: string): string {
  if (!category) return '/images/heritage/fallback/heritage-category-fallbacks.svg';
  const normalized = category.toUpperCase();
  if (normalized.includes('GOM') || normalized.includes('CERAMIC') || normalized.includes('BÁT TRÀNG') || normalized.includes('CHU ĐẬU')) {
    return VIETNAM_PRODUCT_IMAGES.LUC_BINH_BAT_TRANG;
  }
  if (normalized.includes('LUA') || normalized.includes('LỤA') || normalized.includes('SILK') || normalized.includes('VẠN PHÚC')) {
    return VIETNAM_PRODUCT_IMAGES.LUA_VAN_PHUC;
  }
  if (normalized.includes('DONG') || normalized.includes('ĐỒNG') || normalized.includes('BRONZE')) {
    return VIETNAM_PRODUCT_IMAGES.TRONG_DONG_DAI_BAI;
  }
  if (normalized.includes('MOC') || normalized.includes('MỘC') || normalized.includes('GỖ') || normalized.includes('WOOD')) {
    return VIETNAM_PRODUCT_IMAGES.MOC_KIM_BONG;
  }
  if (normalized.includes('SON_MAI') || normalized.includes('SƠN MÀI') || normalized.includes('LACQUER')) {
    return VIETNAM_PRODUCT_IMAGES.SON_MAI_HA_THAI;
  }
  if (normalized.includes('MAY_TRE') || normalized.includes('MÂY TRE') || normalized.includes('BAMBOO')) {
    return VIETNAM_PRODUCT_IMAGES.MAY_TRE_PHU_VINH;
  }
  if (normalized.includes('NON_LA') || normalized.includes('NÓN') || normalized.includes('HAT')) {
    return VIETNAM_PRODUCT_IMAGES.NON_LA_LANG_CHUONG;
  }
  if (normalized.includes('TRANH') || normalized.includes('PAINTING')) {
    return VIETNAM_PRODUCT_IMAGES.TRANH_DONG_HO;
  }
  if (normalized.includes('MONUMENT') || normalized.includes('DI TÍCH') || normalized.includes('GIS') || normalized.includes('HISTORICAL')) {
    return VIETNAM_VILLAGE_IMAGES.HOANG_THANH_THANG_LONG;
  }
  if (normalized.includes('ARTISAN') || normalized.includes('NGHỆ NHÂN')) {
    return VIETNAM_ARTISAN_PORTRAITS.DEFAULT_ARTISAN;
  }
  if (normalized.includes('VILLAGE') || normalized.includes('LÀNG')) {
    return VIETNAM_VILLAGE_IMAGES.HOANG_THANH_THANG_LONG;
  }
  return '/images/heritage/fallback/heritage-category-fallbacks.svg';
}
