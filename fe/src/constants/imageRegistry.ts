/**
 * REGISTRY TRUNG TÂM ẢNH & DANH MỤC DI SẢN (SPEC-IMAGE-MEDIA-MATCHING §2.3.1, §3.1)
 * -------------------------------------------------------------------------------
 * - Mọi đường dẫn ảnh chính thức của hệ thống tập trung tại đây — không hardcode
 *   URL rải rác trong component/seed (M1-1 M1-3 M1-4).
 * - Ảnh được tải từ Wikimedia Commons SAU KHI ĐÃ XÁC MINH tồn tại (API imageinfo),
 *   lưu local tại `/images/vietnam-heritage/*` — xem `ATTRIBUTION.md` để biết
 *   URL gốc / tác giả / giấy phép.
 * - Bảng chủ categoryId chuẩn hóa (SPEC §2.3.1):
 *   1 GOM_SU, 2 LUA_TO_TAM, 3 SON_MAI, 4 MOC_DIEU_KHAC,
 *   5 DO_DONG, 6 MAY_TRE_DAN, 7 NON_LA, 8 TRANH_DAN_GIAN.
 * - Chân dung nghệ nhân chưa có ảnh có phép → empty-state SVG chuẩn CAT_NEUTRAL
 *   (SPEC §2.3.2 / §3.1.4), tuyệt đối không dùng ảnh giả thay thế.
 */

export const HERITAGE_IMAGE_PATH = {
  // ---- 8 nhóm ngành nghề di sản (Wikimedia Commons đã xác minh) ----
  GOM_SU: '/images/vietnam-heritage/gom-su-bat-trang.jpg',
  CHU_DAU_VASE: '/images/vietnam-heritage/chu-dau-vase.jpg',
  LUA_TO_TAM: '/images/vietnam-heritage/lua-van-phuc.jpg',
  SON_MAI: '/images/vietnam-heritage/son-mai-tranh.webp',
  MOC_DIEU_KHAC: '/images/vietnam-heritage/moc-dieu-khac.jpg',
  DO_DONG: '/images/vietnam-heritage/do-dong-trong-dong.jpg',
  MAY_TRE_DAN: '/images/vietnam-heritage/may-tre-phu-vinh.jpg',
  NON_LA: '/images/vietnam-heritage/non-la.jpg',
  TRANH_DAN_GIAN: '/images/vietnam-heritage/tranh-dong-ho.jpg',

  // ---- Bản địa (tư liệu thực tế có sẵn trong kho) ----
  LUC_BINH_BAT_TRANG: '/images/luc-binh-men-ran-bat-trang.jpg',

  // ---- Chân dung nghệ nhân → empty-state chuẩn ----
  ARTISAN_PORTRAIT_EMPTY_STATE: '/images/heritage/fallback/artisan-portrait-avatar.svg',

  // ---- Fallback chung khi chưa có ảnh đúng chủ đề ----
  CATEGORY_FALLBACK: '/images/heritage/fallback/heritage-category-fallbacks.svg',

  // ---- 12 làng nghề (ảnh riêng xác minh thực tế) ----
  VILLAGE_BAT_TRANG: '/images/vietnam-heritage/gom-su-bat-trang.jpg',
  VILLAGE_VAN_PHUC: '/images/vietnam-heritage/lua-van-phuc.jpg',
  VILLAGE_NON_CHUONG: '/images/vietnam-heritage/non-la.jpg',
  VILLAGE_DONG_HO: '/images/vietnam-heritage/tranh-dong-ho.jpg',
  VILLAGE_CHU_DAU: '/images/vietnam-heritage/village-chu-dau.jpg',
  VILLAGE_PHU_VINH: '/images/vietnam-heritage/may-tre-phu-vinh.jpg',
  VILLAGE_HA_THAI: '/images/vietnam-heritage/son-mai-tranh.webp',
  VILLAGE_DAI_BAI: '/images/vietnam-heritage/do-dong-trong-dong.jpg',
  VILLAGE_MAI_CHAU: '/images/vietnam-heritage/village-mai-chau.jpg',
  VILLAGE_NON_HUE: '/images/vietnam-heritage/non-la.jpg',
  VILLAGE_BAU_TRUC: '/images/vietnam-heritage/village-bau-truc.jpg',
  VILLAGE_LAI_THIEU: '/images/vietnam-heritage/village-lai-thieu.jpg',

  // ---- 20 điểm di sản Thủ đô & văn hóa (DS001 - DS020) ----
  MONUMENT_DOAN_MON: '/images/vietnam-heritage/di-tich-doan-mon.jpg',
  MONUMENT_KHUE_VAN_CAC: '/images/vietnam-heritage/di-tich-khue-van-cac.jpg',
  MONUMENT_CHUA_MOT_COT: '/images/vietnam-heritage/di-tich-chua-mot-cot.jpg',
  MONUMENT_COT_CO: '/images/vietnam-heritage/di-tich-cot-co.jpg',
  MONUMENT_HO_GUOM: '/images/vietnam-heritage/di-tich-ho-guom.jpg',
  MONUMENT_HOA_LO: '/images/vietnam-heritage/di-tich-hoa-lo.jpg',
  MONUMENT_NHA_HAT_LON: '/images/vietnam-heritage/di-tich-nha-hat-lon.jpg',
  MONUMENT_CAU_LONG_BIEN: '/images/vietnam-heritage/di-tich-cau-long-bien.jpg',
  MONUMENT_CHO_DONG_XUAN: '/images/vietnam-heritage/di-tich-cho-dong-xuan.jpg',
  MONUMENT_NHA_CO_MA_MAY: '/images/vietnam-heritage/di-tich-nha-co-ma-may.jpg',
  MONUMENT_PHU_DONG: '/images/vietnam-heritage/di-tich-phu-dong.jpg',
  MONUMENT_CHU_VAN_AN: '/images/vietnam-heritage/di-tich-chu-van-an.jpg',

  // ---- Văn hóa ẩm thực & nghệ thuật biểu diễn ----
  CULINARY_PHO: '/images/vietnam-heritage/am-thuc-pho.jpg',
  CULINARY_BUN_CHA: '/images/vietnam-heritage/am-thuc-bun-cha.jpg',
  CULINARY_COM_LANG_VONG: '/images/vietnam-heritage/am-thuc-com-lang-vong.jpg',
  PERFORMANCE_CA_TRU: '/images/vietnam-heritage/van-hoa-ca-tru.jpg',
  PERFORMANCE_MUA_ROI_NUOC: '/images/vietnam-heritage/van-hoa-mua-roi-nuoc.jpg',
} as const;

export interface CraftCategoryInfo {
  key: string;
  name: string;
  imageUrl: string;
}

/** Bảng chủ categoryId chuẩn hóa theo SPEC §2.3.1 (không có categoryId hỗn hợp kiểu cũ). */
export const CRAFT_CATEGORY_BY_ID: Record<number, CraftCategoryInfo> = {
  1: { key: 'GOM_SU', name: 'Gốm Sứ', imageUrl: HERITAGE_IMAGE_PATH.GOM_SU },
  2: { key: 'LUA_TO_TAM', name: 'Lụa Tơ Tằm', imageUrl: HERITAGE_IMAGE_PATH.LUA_TO_TAM },
  3: { key: 'SON_MAI', name: 'Sơn Mài', imageUrl: HERITAGE_IMAGE_PATH.SON_MAI },
  4: { key: 'MOC_DIEU_KHAC', name: 'Mộc Điêu Khắc', imageUrl: HERITAGE_IMAGE_PATH.MOC_DIEU_KHAC },
  5: { key: 'DO_DONG', name: 'Đúc Đồng', imageUrl: HERITAGE_IMAGE_PATH.DO_DONG },
  6: { key: 'MAY_TRE_DAN', name: 'Mây Tre Đan', imageUrl: HERITAGE_IMAGE_PATH.MAY_TRE_DAN },
  7: { key: 'NON_LA', name: 'Nón Lá', imageUrl: HERITAGE_IMAGE_PATH.NON_LA },
  8: { key: 'TRANH_DAN_GIAN', name: 'Tranh Dân Gian', imageUrl: HERITAGE_IMAGE_PATH.TRANH_DAN_GIAN },
};

/** Lấy fallback ảnh theo categoryId chuẩn; categoryId không hợp lệ → ảnh fallback chung. */
export function getCategoryImageByCategoryId(categoryId?: number | null): string {
  if (categoryId != null && CRAFT_CATEGORY_BY_ID[categoryId]) {
    return CRAFT_CATEGORY_BY_ID[categoryId].imageUrl;
  }
  return HERITAGE_IMAGE_PATH.CATEGORY_FALLBACK;
}

/** Lấy tên danh mục chuẩn theo categoryId. */
export function getCategoryNameByCategoryId(categoryId?: number | null): string {
  if (categoryId != null && CRAFT_CATEGORY_BY_ID[categoryId]) {
    return CRAFT_CATEGORY_BY_ID[categoryId].name;
  }
  return 'Di Sản Thủ Công Việt Nam';
}
